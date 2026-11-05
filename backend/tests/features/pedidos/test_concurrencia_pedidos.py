"""RNF-07 / BR-022 (criterio 1): dos pedidos simultáneos por el último stock; solo uno lo
reserva y el otro queda en REQUIERE_PRODUCCION. Usa conexiones reales con datos confirmados
y los borra al final."""

import asyncio
from uuid import UUID, uuid4

from app.features.pedidos.confirmacion import confirmar_en
from app.features.pedidos.schemas import ConfirmacionOut
from tests.conftest import Conn
from tests.features.inventario.conftest import insertar_producto, stock_de
from tests.features.inventario.test_concurrencia import ADMIN_SEED, _conectar


async def _pedido(conn: Conn, cliente: UUID, producto: UUID) -> UUID:
    cur = await conn.execute(
        "insert into public.pedidos (cliente_id, origen, tipo_entrega, total, saldo, creado_por) "
        "values (%s, 'MANUAL', 'INMEDIATA', 5, 5, %s) returning id",
        (cliente, ADMIN_SEED),
    )
    fila = await cur.fetchone()
    assert fila is not None
    await conn.execute(
        "insert into public.pedido_items (pedido_id, producto_id, cantidad, precio_unitario) "
        "values (%s, %s, 5, 1)",
        (fila["id"], producto),
    )
    return fila["id"]


async def _confirmar(conn: Conn, pedido: UUID) -> ConfirmacionOut:
    async with conn.transaction():
        return await confirmar_en(conn, ADMIN_SEED, pedido)


async def test_rnf07_dos_confirmaciones_por_el_ultimo_stock() -> None:
    a, b, c = await _conectar(), await _conectar(), await _conectar()
    producto = await insertar_producto(c, stock="5", nombre="Último stock de pedidos")
    cur = await c.execute(
        "insert into public.clientes (nombre, telefono) values ('Concurrencia', %s) returning id",
        (f"+519{uuid4().int % 10**8:08d}",),
    )
    fila = await cur.fetchone()
    assert fila is not None
    cliente = fila["id"]
    pedidos = [await _pedido(c, cliente, producto), await _pedido(c, cliente, producto)]
    try:
        resultados = await asyncio.gather(_confirmar(a, pedidos[0]), _confirmar(b, pedidos[1]))
        estados = sorted(r.comanda.estado for r in resultados)
        assert estados == ["PENDIENTE", "REQUIERE_PRODUCCION"]
        reservadas = sorted(r.pedido.items[0].cantidad_reservada for r in resultados)
        assert reservadas == [0, 5]
        assert await stock_de(c, "productos", producto) == {"stock_actual": 5, "stock_reservado": 5}
    finally:
        for p in pedidos:
            await c.execute(
                "delete from public.comanda_historial where comanda_id in "
                "(select id from public.comandas where pedido_id = %s)",
                (p,),
            )
            await c.execute("delete from public.comandas where pedido_id = %s", (p,))
            await c.execute("delete from public.pedidos where id = %s", (p,))
        await c.execute("delete from public.clientes where id = %s", (cliente,))
        await c.execute("delete from public.productos where id = %s", (producto,))
        for conn in (a, b, c):
            await conn.close()
