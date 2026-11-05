"""Producción: lotes (creación, consumo, producción). Todo cambio de stock pasa por
`inventario.service` (salida, entrada); recetas y diseño, por `inventario.catalogo`.

Estados: EN_PROCESO sin consumo → EN_PROCESO con consumo registrado → TERMINADO.
"""

from decimal import Decimal
from uuid import UUID

from psycopg.rows import DictRow

from app.core import db
from app.core.errors import NoEncontrado, ReglaNegocio
from app.features.inventario import catalogo
from app.features.inventario import service as inventario
from app.features.inventario.schemas import OrigenMovimiento, TipoItem
from app.features.pedidos import reservas as reservas_pedido
from app.features.produccion import repository
from app.features.produccion.repository import Conn
from app.features.produccion.schemas import (
    ConsumoIn,
    EstadoLote,
    FaltanteOut,
    LoteCreadoOut,
    LoteIn,
    LoteOut,
    OrigenLote,
    ProduccionIn,
)
from app.features.usuarios.schemas import PerfilOut


async def _detalle(conn: Conn, lote_id: UUID) -> LoteOut:
    lote = await repository.obtener_lote(conn, lote_id)
    assert lote is not None
    return LoteOut.model_validate({**lote, "materiales": await repository.consumos(conn, lote_id)})


async def _lote_en_proceso(conn: Conn, lote_id: UUID) -> DictRow:
    """Bloquea el lote: dos registros simultáneos sobre el mismo lote se ordenan."""
    lote = await repository.obtener_lote(conn, lote_id, bloquear=True)
    if lote is None:
        raise NoEncontrado("El lote no existe.")
    if lote["estado"] == EstadoLote.TERMINADO:
        raise ReglaNegocio(f"El lote {lote['numero']} ya está terminado.")
    return lote


async def crear_lote(usuario: PerfilOut, datos: LoteIn) -> LoteCreadoOut:
    """CUS-14: BR-014 (esperados = receta por cantidad; faltantes sin bloquear) y BR-018."""
    async with db.transaction() as conn:
        producto = await catalogo.obtener_producto(conn, datos.producto_id)
        if not producto.activo:
            raise ReglaNegocio(f"{producto.nombre} está inactivo.")
        if datos.pedido_id is not None:
            await reservas_pedido.validar_pedido_para_lote(conn, datos.pedido_id, producto.id)
        requeridos = await catalogo.materiales_de_receta(
            conn, producto.id, datos.cantidad_planificada
        )
        if not requeridos:
            raise ReglaNegocio(f"{producto.nombre} no tiene receta: agrégala en Inventario.")

        lote_id = await repository.insertar_lote(
            conn,
            producto_id=producto.id,
            origen=datos.origen,
            pedido_id=datos.pedido_id,
            cantidad=datos.cantidad_planificada,
            creado_por=usuario.id,
        )
        await repository.insertar_consumos(
            conn, lote_id, [(r.material_id, r.cantidad) for r in requeridos]
        )
        alerta = producto.es_impreso and await catalogo.contar_lote_impreso(conn, producto.id)
        lote = await _detalle(conn, lote_id)

    faltantes = [
        FaltanteOut(
            material_id=r.material_id,
            nombre=r.nombre,
            unidad=r.unidad,
            necesario=r.cantidad,
            disponible=r.stock_actual,
            faltante=r.faltante,
        )
        for r in requeridos
        if r.faltante > 0
    ]
    return LoteCreadoOut(**lote.model_dump(), faltantes=faltantes, alerta_renovacion=alerta)


async def registrar_consumo(usuario: PerfilOut, lote_id: UUID, datos: ConsumoIn) -> LoteOut:
    """CUS-15, BR-015: una sola vez por lote; todo o nada (si un material no alcanza, 409)."""
    async with db.transaction() as conn:
        lote = await _lote_en_proceso(conn, lote_id)
        esperados = {c["material_id"]: c for c in await repository.consumos(conn, lote_id)}
        if any(c["cantidad_real"] is not None for c in esperados.values()):
            raise ReglaNegocio(f"El consumo del lote {lote['numero']} ya se registró.")
        if {i.material_id for i in datos.items} != set(esperados):
            raise ReglaNegocio("Registra la cantidad usada de cada material del lote, y solo esos.")

        for item in datos.items:
            await repository.fijar_consumo_real(conn, lote_id, item.material_id, item.cantidad_real)
            if item.cantidad_real > 0:
                await inventario.salida(
                    conn,
                    TipoItem.MATERIAL,
                    item.material_id,
                    item.cantidad_real,
                    OrigenMovimiento.CONSUMO,
                    lote_id,
                    usuario.id,
                    f"Consumo del lote {lote['numero']}",
                )
        return await _detalle(conn, lote_id)


async def _reservar_para_pedido(
    conn: Conn, lote: DictRow, producido: Decimal, usuario_id: UUID
) -> None:
    """BR-016: lo producido por un lote de origen PEDIDO se reserva para ese pedido."""
    if lote["origen"] == OrigenLote.PEDIDO and lote["pedido_id"] is not None:
        await reservas_pedido.reservar_lote(
            conn, lote["pedido_id"], lote["producto_id"], producido, usuario_id
        )


async def registrar_produccion(usuario: PerfilOut, lote_id: UUID, datos: ProduccionIn) -> LoteOut:
    """CUS-16, BR-016: suma lo elaborado al stock y guarda la diferencia con su causa."""
    async with db.transaction() as conn:
        lote = await _lote_en_proceso(conn, lote_id)
        consumos = await repository.consumos(conn, lote_id)
        if any(c["cantidad_real"] is None for c in consumos):
            raise ReglaNegocio(f"Primero registra el consumo del lote {lote['numero']}.")
        causa = datos.causa_diferencia or None
        if datos.cantidad_producida < lote["cantidad_planificada"] and causa is None:
            raise ReglaNegocio("Se elaboró menos de lo planificado: indica la causa.")

        await repository.terminar_lote(conn, lote_id, datos.cantidad_producida, causa)
        if datos.cantidad_producida > 0:
            await inventario.entrada(
                conn,
                TipoItem.PRODUCTO,
                lote["producto_id"],
                datos.cantidad_producida,
                OrigenMovimiento.PRODUCCION,
                lote_id,
                usuario.id,
                f"Producción del lote {lote['numero']}",
            )
        await _reservar_para_pedido(conn, lote, datos.cantidad_producida, usuario.id)
        return await _detalle(conn, lote_id)
