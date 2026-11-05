"""Service de mermas (BR-017). El descuento pasa por `inventario.service.salida`."""

from decimal import Decimal
from uuid import UUID, uuid4

from app.core import db
from app.core.errors import NoEncontrado
from app.features.inventario import service as inventario
from app.features.inventario.schemas import OrigenMovimiento, TipoItem
from app.features.produccion import repository
from app.features.produccion.repository import Conn
from app.features.produccion.schemas import MermaIn, MermaOut
from app.features.usuarios.schemas import PerfilOut


async def registrar_merma(usuario: PerfilOut, datos: MermaIn) -> MermaOut:
    """CUS-17, BR-017: descuenta stock (409 si no alcanza) y guarda la causa; lote opcional."""
    merma_id: UUID = uuid4()
    async with db.transaction() as conn:
        if datos.lote_id is not None and not await repository.existe_lote(conn, datos.lote_id):
            raise NoEncontrado("El lote no existe.")
        # Primero la salida: valida que el ítem exista y alcance; la merma usa el mismo id.
        movimiento = await inventario.salida(
            conn,
            datos.tipo_item,
            datos.item_id,
            datos.cantidad,
            OrigenMovimiento.MERMA,
            merma_id,
            usuario.id,
            datos.causa,
        )
        merma = await repository.insertar_merma(
            conn,
            merma_id=merma_id,
            lote_id=datos.lote_id,
            tipo_item=datos.tipo_item,
            item_id=datos.item_id,
            cantidad=datos.cantidad,
            causa=datos.causa,
            creado_por=usuario.id,
        )
    return MermaOut.model_validate({**merma, "stock_resultante": movimiento.stock_resultante})


async def registrar_sin_salida(
    conn: Conn,
    *,
    tipo_item: TipoItem,
    item_id: UUID,
    cantidad: Decimal,
    causa: str,
    usuario_id: UUID,
) -> UUID:
    """BR-028: merma de algo que ya salió del stock (una devolución con destino MERMA). Solo
    queda el registro, sin otra salida. Público para pedidos."""
    merma_id = uuid4()
    await repository.insertar_merma(
        conn,
        merma_id=merma_id,
        lote_id=None,
        tipo_item=tipo_item,
        item_id=item_id,
        cantidad=cantidad,
        causa=causa,
        creado_por=usuario_id,
    )
    return merma_id
