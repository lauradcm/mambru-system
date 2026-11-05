"""Pagos y comprobante interno (BR-026, RN-07)."""

from uuid import UUID

from psycopg.rows import DictRow

from app.core import db
from app.core.errors import NoEncontrado, ReglaNegocio
from app.features.pedidos import repository, ventas_repository
from app.features.pedidos.repository import Conn
from app.features.pedidos.schemas import EstadoPedido
from app.features.pedidos.schemas_ventas import (
    ComprobanteItem,
    ComprobanteOut,
    PagoIn,
    PagoOut,
    PagoRegistradoOut,
)
from app.features.pedidos.service import pedido_bloqueado
from app.features.usuarios.schemas import PerfilOut

_COBRABLES = {EstadoPedido.CONFIRMADO, EstadoPedido.ENTREGADO}


async def _comprobante(conn: Conn, pedido: DictRow, pago_id: UUID) -> ComprobanteOut:
    """El comprobante de un pago muestra los pagos hasta ese y el saldo que quedó entonces."""
    pagos = await ventas_repository.pagos(conn, pedido["id"])
    hasta = next((i for i, p in enumerate(pagos) if p["id"] == pago_id), None)
    if hasta is None:
        raise NoEncontrado("El pago no existe en este pedido.")
    pagos = pagos[: hasta + 1]
    items = await repository.items(conn, pedido["id"])
    return ComprobanteOut(
        numero=pagos[-1]["comprobante_numero"],
        fecha=pagos[-1]["creado_en"],
        pedido=pedido["codigo"],
        cliente=pedido["cliente"] or "",
        telefono=pedido["telefono"],
        items=[
            ComprobanteItem(
                producto=i["producto"],
                cantidad=i["cantidad"],
                precio_unitario=i["precio_unitario"],
                subtotal=(i["cantidad"] * i["precio_unitario"]).quantize(i["precio_unitario"]),
            )
            for i in items
        ],
        total=pedido["total"],
        pagos=[PagoOut.model_validate(p) for p in pagos],
        saldo=pedido["total"] - sum(p["monto"] for p in pagos),
    )


async def registrar_pago(usuario: PerfilOut, pedido_id: UUID, datos: PagoIn) -> PagoRegistradoOut:
    """CUS-27: 0 < monto ≤ saldo; el saldo se descuenta en un UPDATE condicionado."""
    async with db.transaction() as conn:
        pedido = await pedido_bloqueado(conn, pedido_id)
        if pedido["estado"] not in _COBRABLES:
            raise ReglaNegocio("Solo se registran pagos de pedidos confirmados o entregados.")
        fila = await ventas_repository.restar_saldo(conn, pedido_id, datos.monto)
        if fila is None:
            raise ReglaNegocio(
                f"El pago supera el saldo de S/ {pedido['saldo']:.2f}.",
                {"saldo": pedido["saldo"]},
            )
        pago = await ventas_repository.insertar_pago(
            conn, pedido_id, datos.monto, datos.medio, usuario.id
        )
        comprobante = await _comprobante(conn, pedido, pago["id"])
    return PagoRegistradoOut(
        pago=PagoOut.model_validate(pago), saldo=fila["saldo"], comprobante=comprobante
    )


async def obtener_comprobante(pedido_id: UUID, pago_id: UUID) -> ComprobanteOut:
    async with db.transaction() as conn:
        pedido = await repository.obtener_pedido(conn, pedido_id)
        if pedido is None:
            raise NoEncontrado("El pedido no existe.")
        return await _comprobante(conn, pedido, pago_id)
