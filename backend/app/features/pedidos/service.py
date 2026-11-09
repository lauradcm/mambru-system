"""Pedidos: validador único de transiciones (BR-024) y crear/editar borradores.

Confirmación, comandas, entrega, pagos, cancelación y devoluciones viven en módulos hermanos y
todos validan sus cambios de estado con `validar_pedido` y `validar_comanda`.
"""

from datetime import date, timedelta
from decimal import ROUND_HALF_UP, Decimal
from uuid import UUID

from psycopg.rows import DictRow

from app.core import db
from app.core.errors import NoEncontrado, ReglaNegocio, TransicionInvalida
from app.features.inventario import catalogo
from app.features.pedidos import borradores_repository, repository
from app.features.pedidos.repository import Conn
from app.features.pedidos.schemas import (
    EstadoComanda,
    EstadoPedido,
    PedidoIn,
    PedidoOut,
    TipoEntrega,
)
from app.features.usuarios.schemas import PerfilOut

P, C = EstadoPedido, EstadoComanda

# BR-024 (docs/01-business-rules.md). `None` = la entidad aún no existe.
TRANSICIONES_PEDIDO: dict[EstadoPedido | None, set[EstadoPedido]] = {
    None: {P.BORRADOR},
    P.BORRADOR: {P.CONFIRMADO, P.CANCELADO},
    P.CONFIRMADO: {P.ENTREGADO, P.CANCELADO},
}
TRANSICIONES_COMANDA: dict[EstadoComanda | None, set[EstadoComanda]] = {
    None: {C.PENDIENTE, C.REQUIERE_PRODUCCION},
    C.PENDIENTE: {C.EN_ALISTAMIENTO, C.CANCELADA},
    C.REQUIERE_PRODUCCION: {C.EN_ALISTAMIENTO, C.CANCELADA},
    C.EN_ALISTAMIENTO: {C.LISTA, C.CANCELADA},
    C.LISTA: {C.ENTREGADA, C.CANCELADA},
}

_ETIQUETA = {None: "nuevo"}


def _validar[E: (EstadoPedido, EstadoComanda)](
    tabla: dict[E | None, set[E]], entidad: str, origen: E | None, destino: E
) -> None:
    if destino not in tabla.get(origen, set()):
        desde = _ETIQUETA.get(origen, str(origen))
        raise TransicionInvalida(
            f"{entidad.capitalize()}: no se puede pasar de {desde} a {destino}.",
            {"entidad": entidad, "desde": origen, "hacia": destino},
        )


def validar_pedido(origen: EstadoPedido | None, destino: EstadoPedido) -> None:
    _validar(TRANSICIONES_PEDIDO, "pedido", origen, destino)


def validar_comanda(origen: EstadoComanda | None, destino: EstadoComanda) -> None:
    _validar(TRANSICIONES_COMANDA, "comanda", origen, destino)


async def detalle(conn: Conn, pedido_id: UUID) -> PedidoOut:
    pedido = await repository.obtener_pedido(conn, pedido_id)
    assert pedido is not None
    return PedidoOut.model_validate({**pedido, "items": await repository.items(conn, pedido_id)})


async def pedido_bloqueado(conn: Conn, pedido_id: UUID) -> DictRow:
    """El pedido queda tomado hasta el fin de la transacción: sus operaciones se ordenan."""
    pedido = await repository.obtener_pedido(conn, pedido_id, bloquear=True)
    if pedido is None:
        raise NoEncontrado("El pedido no existe.")
    return pedido


async def _precios(
    conn: Conn, datos: PedidoIn
) -> tuple[list[tuple[UUID, Decimal, Decimal]], Decimal]:
    """Precio desde productos.precio_venta y total a céntimos (el cliente no los envía)."""
    if datos.cliente_id is not None:
        cliente = await repository.cliente_activo(conn, datos.cliente_id)
        if cliente is None:
            raise NoEncontrado("El cliente no existe.")
        if not cliente["activo"]:
            raise ReglaNegocio(f"{cliente['nombre']} está inactivo.")
    productos = await catalogo.productos_para_venta(conn, [i.producto_id for i in datos.items])
    lineas = []
    for item in datos.items:
        producto = productos.get(item.producto_id)
        if producto is None:
            raise NoEncontrado("Algún producto no existe.")
        if not producto.activo:
            raise ReglaNegocio(f"{producto.nombre} está inactivo.")
        lineas.append((item.producto_id, item.cantidad, producto.precio_venta))
    total = sum((c * p for _, c, p in lineas), Decimal(0))
    return lineas, total.quantize(Decimal("0.01"), ROUND_HALF_UP)


def _fecha(datos: PedidoIn) -> date | None:
    # Una entrega inmediata no lleva fecha programada.
    return None if datos.tipo_entrega is TipoEntrega.INMEDIATA else datos.fecha_entrega


async def crear_pedido(usuario: PerfilOut, datos: PedidoIn) -> PedidoOut:
    """CUS-23: pedido BORRADOR con precios y total del servidor (BR-029)."""
    validar_pedido(None, P.BORRADOR)
    async with db.transaction() as conn:
        lineas, total = await _precios(conn, datos)
        pedido_id = await repository.insertar_pedido(
            conn,
            cliente_id=datos.cliente_id,
            tipo_entrega=datos.tipo_entrega,
            fecha_entrega=_fecha(datos),
            total=total,
            creado_por=usuario.id,
        )
        await repository.reemplazar_items(conn, pedido_id, lineas)
        return await detalle(conn, pedido_id)


async def editar_pedido(pedido_id: UUID, datos: PedidoIn) -> PedidoOut:
    """CUS-23: solo un BORRADOR se edita (BR-024); reemplaza ítems y recalcula el total."""
    async with db.transaction() as conn:
        pedido = await pedido_bloqueado(conn, pedido_id)
        if pedido["estado"] != P.BORRADOR:
            raise TransicionInvalida(f"El pedido {pedido['codigo']} ya no es un borrador.")
        lineas, total = await _precios(conn, datos)
        await repository.actualizar_borrador(
            conn,
            pedido_id,
            cliente_id=datos.cliente_id,
            tipo_entrega=datos.tipo_entrega,
            fecha_entrega=_fecha(datos),
            total=total,
        )
        await repository.reemplazar_items(conn, pedido_id, lineas)
        return await detalle(conn, pedido_id)


# CUS-22: los usa el webhook de WhatsApp dentro de su propia transacción (BR-021).
async def cliente_por_telefono(conn: Conn, telefono: str) -> UUID | None:
    return await borradores_repository.cliente_por_telefono(conn, telefono)


async def crear_borrador_whatsapp(conn: Conn, cliente_id: UUID | None, texto: str) -> UUID:
    """Sin cliente si el número no está registrado: el Trabajador lo asigna al completarlo."""
    validar_pedido(None, P.BORRADOR)
    return await borradores_repository.insertar_borrador_whatsapp(conn, cliente_id, texto)


async def agregar_texto_borrador(
    conn: Conn, pedido_id: UUID, linea: str, ventana: timedelta
) -> bool:
    """False si el pedido ya no es un borrador de WhatsApp o salió de la ventana (Q-69)."""
    return await borradores_repository.agregar_texto(conn, pedido_id, linea, ventana)
