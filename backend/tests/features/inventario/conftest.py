from collections.abc import Awaitable, Callable
from decimal import Decimal
from uuid import UUID, uuid4

import pytest

from tests.conftest import Conn

CrearItem = Callable[..., Awaitable[UUID]]


async def insertar_material(
    conn: Conn, *, stock: str = "0", minimo: str = "0", nombre: str = "Cartulina de prueba"
) -> UUID:
    cur = await conn.execute(
        "insert into public.materiales (codigo, nombre, unidad, stock_actual, stock_minimo) "
        "values (%s, %s, 'pliego', %s, %s) returning id",
        (f"T-{uuid4().hex[:10]}", nombre, Decimal(stock), Decimal(minimo)),
    )
    fila = await cur.fetchone()
    assert fila is not None
    return fila["id"]


async def insertar_producto(
    conn: Conn, *, stock: str = "0", reservado: str = "0", nombre: str = "Caja de prueba"
) -> UUID:
    cur = await conn.execute(
        "insert into public.productos (codigo, nombre, categoria, precio_venta, stock_actual, "
        "stock_reservado) values (%s, %s, 'Pruebas', 1, %s, %s) returning id",
        (f"T-{uuid4().hex[:10]}", nombre, Decimal(stock), Decimal(reservado)),
    )
    fila = await cur.fetchone()
    assert fila is not None
    return fila["id"]


@pytest.fixture
def crear_material(db_conn: Conn) -> CrearItem:
    async def _crear(**kwargs: str) -> UUID:
        return await insertar_material(db_conn, **kwargs)

    return _crear


@pytest.fixture
def crear_producto(db_conn: Conn) -> CrearItem:
    async def _crear(**kwargs: str) -> UUID:
        return await insertar_producto(db_conn, **kwargs)

    return _crear


async def stock_de(conn: Conn, tabla: str, item_id: UUID) -> dict[str, Decimal]:
    columnas = "stock_actual" + (", stock_reservado" if tabla == "productos" else "")
    cur = await conn.execute(f"select {columnas} from public.{tabla} where id = %s", (item_id,))
    fila = await cur.fetchone()
    assert fila is not None
    return dict(fila)


async def contar(conn: Conn, sql: str, *params: object) -> int:
    cur = await conn.execute(sql, params)
    fila = await cur.fetchone()
    assert fila is not None
    return int(next(iter(fila.values())))
