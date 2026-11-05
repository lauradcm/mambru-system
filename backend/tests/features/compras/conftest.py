from collections.abc import Awaitable, Callable
from decimal import Decimal
from uuid import UUID, uuid4

import pytest

from tests.conftest import Conn
from tests.features.inventario.conftest import insertar_material

CrearProveedor = Callable[..., Awaitable[UUID]]
CrearCompra = Callable[..., Awaitable[UUID]]


@pytest.fixture
def crear_proveedor(db_conn: Conn) -> CrearProveedor:
    """Proveedor activo que ofrece los materiales indicados."""

    async def _crear(*materiales: UUID, activo: bool = True) -> UUID:
        cur = await db_conn.execute(
            "insert into public.proveedores (razon_social, ruc, activo) values (%s, %s, %s) "
            "returning id",
            (f"Proveedor {uuid4().hex[:6]}", f"{uuid4().int % 10**11:011d}", activo),
        )
        fila = await cur.fetchone()
        assert fila is not None
        for m in materiales:
            await db_conn.execute(
                "insert into public.proveedor_materiales values (%s, %s)", (fila["id"], m)
            )
        return fila["id"]

    return _crear


@pytest.fixture
def crear_compra(db_conn: Conn) -> CrearCompra:
    """Compra PENDIENTE directa en la base: items = {material_id: cantidad}."""

    async def _crear(proveedor: UUID, creado_por: UUID, items: dict[UUID, str]) -> UUID:
        cur = await db_conn.execute(
            "insert into public.compras (proveedor_id, total, creado_por) values (%s, 0, %s) "
            "returning id",
            (proveedor, creado_por),
        )
        fila = await cur.fetchone()
        assert fila is not None
        for material, cantidad in items.items():
            await db_conn.execute(
                "insert into public.compra_items (compra_id, material_id, cantidad, "
                "precio_unitario) values (%s, %s, %s, 1)",
                (fila["id"], material, Decimal(cantidad)),
            )
        return fila["id"]

    return _crear


async def material_nuevo(conn: Conn, stock: str = "0") -> UUID:
    return await insertar_material(conn, stock=stock, nombre="Cartulina de compra")
