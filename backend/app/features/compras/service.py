"""Compras: registro con total del servidor, pendientes sin precios y recepción con stock.

El stock solo cambia a través de `inventario.service.entrada` (nunca por su repository).
"""

from decimal import ROUND_HALF_UP, Decimal
from uuid import UUID

from psycopg.rows import DictRow

from app.core import db
from app.core.errors import NoEncontrado, ReglaNegocio
from app.features.compras import repository
from app.features.compras.repository import Conn
from app.features.compras.schemas import (
    CompraIn,
    CompraOut,
    CompraPendienteOut,
    EstadoCompra,
    RecepcionIn,
    RecepcionOut,
)
from app.features.inventario import service as inventario
from app.features.inventario.schemas import OrigenMovimiento, TipoItem
from app.features.usuarios.schemas import PerfilOut

_CENTIMO = Decimal("0.01")


def _num(valor: Decimal) -> str:
    """`4.000` → `4`; `2.250` → `2.25`."""
    return f"{valor.normalize():f}"


def calcular_total(datos: CompraIn) -> Decimal:
    """BR-029: el total lo calcula el servidor (suma de cantidad por precio, a céntimos)."""
    total = sum((i.cantidad * i.precio_unitario for i in datos.items), Decimal(0))
    return total.quantize(_CENTIMO, rounding=ROUND_HALF_UP)


async def _validar_proveedor_y_materiales(conn: Conn, datos: CompraIn) -> None:
    proveedor = await repository.obtener_proveedor(conn, datos.proveedor_id)
    if proveedor is None:
        raise NoEncontrado("El proveedor no existe.")
    if not proveedor["activo"]:
        raise ReglaNegocio(f"{proveedor['razon_social']} está inactivo.")

    pedidos = [i.material_id for i in datos.items]
    materiales = {
        m["id"]: m
        for m in await repository.materiales_de_proveedor(conn, datos.proveedor_id, pedidos)
    }
    if len(materiales) != len(pedidos):
        raise NoEncontrado("Algún material no existe.")
    for m in materiales.values():
        if not m["activo"]:
            raise ReglaNegocio(f"{m['nombre']} está inactivo.")
        if not m["ofrecido"]:
            raise ReglaNegocio(
                f"{proveedor['razon_social']} no ofrece {m['nombre']}.", {"material_id": m["id"]}
            )


async def crear_compra(usuario: PerfilOut, datos: CompraIn) -> CompraOut:
    """CUS-07: compra PENDIENTE con total del servidor y autor del token (BR-029)."""
    async with db.transaction() as conn:
        await _validar_proveedor_y_materiales(conn, datos)
        compra = await repository.insertar_compra(
            conn,
            proveedor_id=datos.proveedor_id,
            total=calcular_total(datos),
            evidencia_path=datos.evidencia_path,
            creado_por=usuario.id,
        )
        items = await repository.insertar_items(
            conn,
            compra["id"],
            [(i.material_id, i.cantidad, i.precio_unitario) for i in datos.items],
        )
    return CompraOut.model_validate({**compra, "items": items})


async def listar_pendientes() -> list[CompraPendienteOut]:
    """CUS-08: lo que falta recibir, sin precios ni total (RNF-02, BR-004)."""
    async with db.transaction() as conn:
        filas = await repository.listar_pendientes(conn)
    return [CompraPendienteOut.model_validate(f) for f in filas]


def _excesos(datos: RecepcionIn, items: dict[UUID, DictRow]) -> list[str]:
    """Líneas de texto de los materiales que superan lo pendiente."""
    excesos = []
    for r in datos.items:
        item = items[r.material_id]
        pendiente = max(item["cantidad"] - item["cantidad_recibida"], Decimal(0))
        if r.cantidad > pendiente:
            excesos.append(
                f"{item['nombre']}: se recibieron {_num(r.cantidad)} {item['unidad']} "
                f"y faltaban {_num(pendiente)}"
            )
    return excesos


async def registrar_recepcion(
    usuario: PerfilOut, compra_id: UUID, datos: RecepcionIn
) -> RecepcionOut:
    """CUS-08: recepción con entrada de inventario por material (BR-008) y estado (BR-007)."""
    async with db.transaction() as conn:
        compra = await repository.bloquear_compra(conn, compra_id)
        if compra is None:
            raise NoEncontrado("La compra no existe.")
        if compra["estado"] == EstadoCompra.RECIBIDA:
            raise ReglaNegocio(f"La compra {compra['codigo']} ya se recibió por completo.")

        items = {i["material_id"]: i for i in await repository.items_de_compra(conn, compra_id)}
        ajenos = [r.material_id for r in datos.items if r.material_id not in items]
        if ajenos:
            raise ReglaNegocio(
                f"Hay materiales que no están en la compra {compra['codigo']}.",
                {"material_ids": ajenos},
            )

        excesos = _excesos(datos, items)
        if excesos and not datos.confirmar_exceso:
            raise ReglaNegocio(
                "La cantidad recibida supera lo pendiente. Confírmala para registrarla.",
                {"excesos": excesos},
            )
        observacion = None
        if excesos:
            observacion = "Recepción mayor a lo pendiente. " + "; ".join(excesos) + "."

        lineas = [(r.material_id, r.cantidad) for r in datos.items]
        recepcion_id = await repository.insertar_recepcion(
            conn, compra_id, lineas, observacion, usuario.id
        )
        for material_id, cantidad in lineas:
            await repository.sumar_recibido(conn, compra_id, material_id, cantidad)
            await inventario.entrada(
                conn,
                TipoItem.MATERIAL,
                material_id,
                cantidad,
                OrigenMovimiento.COMPRA,
                recepcion_id,
                usuario.id,
                f"Recepción de {compra['codigo']}",
            )
        estado = await repository.actualizar_estado(conn, compra_id)
    return RecepcionOut(
        recepcion_id=recepcion_id, estado_compra=EstadoCompra(estado), observacion=observacion
    )
