"""RNF-07 / BR-009: dos salidas simultáneas por el último stock; solo una se aplica.

Necesita dos conexiones reales con datos confirmados (una transacción revertida no es visible
para la otra), así que crea su material, lo usa y lo borra al final.
"""

import asyncio
from collections.abc import AsyncIterator
from decimal import Decimal
from uuid import UUID

import psycopg
import pytest
from psycopg.rows import dict_row

from app.core.config import get_settings
from app.core.errors import StockInsuficiente
from app.features.inventario import service
from app.features.inventario.schemas import MovimientoOut, OrigenMovimiento, TipoItem
from tests.conftest import Conn
from tests.features.inventario.conftest import insertar_material, insertar_producto

ADMIN_SEED = UUID("a0000000-0000-4000-8000-000000000001")


async def _conectar() -> Conn:
    url = get_settings().database_url
    if not url:
        pytest.skip("Sin DATABASE_URL: test de concurrencia omitido.")
    return await psycopg.AsyncConnection.connect(
        url, row_factory=dict_row, prepare_threshold=None, autocommit=True
    )


@pytest.fixture
async def conexiones() -> AsyncIterator[tuple[Conn, Conn, Conn]]:
    a, b, c = await _conectar(), await _conectar(), await _conectar()
    try:
        yield a, b, c
    finally:
        for conn in (a, b, c):
            await conn.close()


async def _salida(conn: Conn, tipo: TipoItem, item: UUID) -> MovimientoOut:
    async with conn.transaction():
        return await service.salida(
            conn, tipo, item, Decimal("5"), OrigenMovimiento.CONSUMO, None, ADMIN_SEED
        )


async def _reservar(conn: Conn, item: UUID) -> Decimal:
    async with conn.transaction():
        return await service.reservar(conn, item, Decimal("5"))


async def _borrar(conn: Conn, tabla: str, columna: str, item: UUID) -> None:
    # Limpieza como postgres: solo el navegador tiene prohibido borrar movimientos.
    await conn.execute(f"delete from public.movimientos_inventario where {columna} = %s", (item,))
    await conn.execute("delete from public.alertas where ref_id = %s", (item,))
    await conn.execute(f"delete from public.{tabla} where id = %s", (item,))


async def test_rnf07_dos_salidas_simultaneas_por_el_ultimo_stock(
    conexiones: tuple[Conn, Conn, Conn],
) -> None:
    a, b, control = conexiones
    material = await insertar_material(control, stock="5", minimo="1")
    try:
        resultados = await asyncio.gather(
            _salida(a, TipoItem.MATERIAL, material),
            _salida(b, TipoItem.MATERIAL, material),
            return_exceptions=True,
        )
        exitos = [r for r in resultados if isinstance(r, MovimientoOut)]
        fallos = [r for r in resultados if isinstance(r, StockInsuficiente)]
        assert (len(exitos), len(fallos)) == (1, 1), resultados
        assert exitos[0].stock_resultante == 0

        cur = await control.execute(
            "select m.stock_actual, (select count(*) from public.movimientos_inventario mi "
            "where mi.material_id = m.id) as movimientos, (select count(*) from public.alertas "
            "where ref_id = m.id) as alertas from public.materiales m where m.id = %s",
            (material,),
        )
        assert await cur.fetchone() == {"stock_actual": 0, "movimientos": 1, "alertas": 1}
    finally:
        await _borrar(control, "materiales", "material_id", material)


async def test_rnf07_dos_reservas_simultaneas_por_el_ultimo_disponible(
    conexiones: tuple[Conn, Conn, Conn],
) -> None:
    a, b, control = conexiones
    producto = await insertar_producto(control, stock="5")
    try:
        resultados = await asyncio.gather(
            _reservar(a, producto), _reservar(b, producto), return_exceptions=True
        )
        assert sorted(type(r).__name__ for r in resultados) == ["Decimal", "StockInsuficiente"]
        cur = await control.execute(
            "select stock_reservado from public.productos where id = %s", (producto,)
        )
        assert await cur.fetchone() == {"stock_reservado": 5}
    finally:
        await _borrar(control, "productos", "producto_id", producto)
