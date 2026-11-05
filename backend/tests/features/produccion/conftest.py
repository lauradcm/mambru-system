from collections.abc import Awaitable, Callable
from decimal import Decimal
from uuid import UUID

import pytest
from httpx import AsyncClient, Response

from tests.conftest import Conn, auth
from tests.features.inventario.conftest import (  # noqa: F401 (fixtures reutilizados)
    crear_material,
    crear_producto,
    insertar_material,
    insertar_producto,
)

CrearProducto = Callable[..., Awaitable[tuple[UUID, dict[str, UUID]]]]


@pytest.fixture
def producto_con_receta(db_conn: Conn) -> CrearProducto:
    """Producto con receta {nombre: (cantidad por unidad, stock del material)}.

    Devuelve (producto_id, {nombre: material_id}).
    """

    async def _crear(
        receta: dict[str, tuple[str, str]], *, impreso: bool = False
    ) -> tuple[UUID, dict[str, UUID]]:
        producto = await insertar_producto(db_conn, nombre="Bolsa de prueba")
        if impreso:
            await db_conn.execute(
                "update public.productos set es_impreso = true where id = %s", (producto,)
            )
        materiales = {}
        for nombre, (por_unidad, stock) in receta.items():
            material = await insertar_material(db_conn, stock=stock, nombre=nombre)
            await db_conn.execute(
                "insert into public.recetas (producto_id, material_id, cantidad_por_unidad) "
                "values (%s, %s, %s)",
                (producto, material, Decimal(por_unidad)),
            )
            materiales[nombre] = material
        return producto, materiales

    return _crear


async def crear_lote_api(
    client: AsyncClient, token: str, producto: UUID, cantidad: str = "100"
) -> dict[str, object]:
    res = await client.post(
        "/api/v1/lotes",
        headers=auth(token),
        json={"producto_id": str(producto), "cantidad_planificada": cantidad, "origen": "STOCK"},
    )
    assert res.status_code == 201, res.text
    return dict(res.json())


async def consumir(
    client: AsyncClient, token: str, lote: object, cantidades: dict[UUID, str]
) -> Response:
    return await client.post(
        f"/api/v1/lotes/{lote}/consumo",
        headers=auth(token),
        json={
            "items": [{"material_id": str(m), "cantidad_real": c} for m, c in cantidades.items()]
        },
    )
