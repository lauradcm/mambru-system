"""BR-022 (reservar lo disponible) y BR-025 (despachar lo reservado)."""

import asyncio
from decimal import Decimal

import pytest

from app.core.errors import StockInsuficiente
from app.features.inventario import service
from app.features.inventario.schemas import OrigenMovimiento
from tests.conftest import Conn, CrearUsuario
from tests.features.inventario.conftest import CrearItem, contar, stock_de
from tests.features.inventario.test_concurrencia import _borrar, _conectar


async def test_br022_reservar_disponible_reserva_lo_que_hay(
    db_conn: Conn, crear_producto: CrearItem
) -> None:
    producto = await crear_producto(stock="10", reservado="4")
    assert await service.reservar_disponible(db_conn, producto, Decimal("3")) == 3
    assert await service.reservar_disponible(db_conn, producto, Decimal("5")) == 3  # quedaban 3
    assert await service.reservar_disponible(db_conn, producto, Decimal("2")) == 0
    assert await stock_de(db_conn, "productos", producto) == {
        "stock_actual": 10,
        "stock_reservado": 10,
    }


async def test_br025_despachar_reservado_baja_fisico_y_reservado(
    db_conn: Conn, crear_usuario: CrearUsuario, crear_producto: CrearItem
) -> None:
    uid = await crear_usuario()
    producto = await crear_producto(stock="10", reservado="6")
    mov = await service.despachar_reservado(
        db_conn, producto, Decimal("4"), OrigenMovimiento.ENTREGA, None, uid
    )
    assert (mov.tipo, mov.origen, mov.stock_resultante) == ("SALIDA", "ENTREGA", 6)
    assert await stock_de(db_conn, "productos", producto) == {
        "stock_actual": 6,
        "stock_reservado": 2,
    }


async def test_br025_despachar_mas_de_lo_reservado_responde_409(
    db_conn: Conn, crear_usuario: CrearUsuario, crear_producto: CrearItem
) -> None:
    uid = await crear_usuario()
    producto = await crear_producto(stock="10", reservado="2")
    with pytest.raises(StockInsuficiente):
        async with db_conn.transaction():
            await service.despachar_reservado(
                db_conn, producto, Decimal("3"), OrigenMovimiento.ENTREGA, None, uid
            )
    assert (await stock_de(db_conn, "productos", producto))["stock_reservado"] == 2
    sql = "select count(*) from public.movimientos_inventario where producto_id = %s"
    assert await contar(db_conn, sql, producto) == 0


async def test_rnf07_dos_reservas_disponibles_por_el_ultimo_stock() -> None:
    from tests.features.inventario.conftest import insertar_producto

    a, b, c = await _conectar(), await _conectar(), await _conectar()
    try:
        producto = await insertar_producto(c, stock="5", nombre="Último stock reservas")

        async def reservar(conn: Conn) -> Decimal:
            async with conn.transaction():
                return await service.reservar_disponible(conn, producto, Decimal("5"))

        resultados = sorted(await asyncio.gather(reservar(a), reservar(b)))
        assert resultados == [0, 5]
        assert await stock_de(c, "productos", producto) == {
            "stock_actual": 5,
            "stock_reservado": 5,
        }
    finally:
        await _borrar(c, "productos", "producto_id", producto)
        for conn in (a, b, c):
            await conn.close()
