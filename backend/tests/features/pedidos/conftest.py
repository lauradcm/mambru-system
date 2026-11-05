from collections.abc import Awaitable, Callable
from uuid import UUID, uuid4

import pytest
from httpx import AsyncClient, Response

from tests.conftest import Conn, auth
from tests.features.inventario.conftest import (  # noqa: F401 (fixtures reutilizados)
    crear_material,
    crear_producto,
    insertar_producto,
)

CrearCliente = Callable[..., Awaitable[UUID]]


@pytest.fixture
def crear_cliente(db_conn: Conn) -> CrearCliente:
    async def _crear(*, tipo: str = "MINORISTA", activo: bool = True) -> UUID:
        cur = await db_conn.execute(
            "insert into public.clientes (nombre, telefono, tipo, activo) "
            "values (%s, %s, %s, %s) returning id",
            (f"Cliente {uuid4().hex[:6]}", f"+519{uuid4().int % 10**8:08d}", tipo, activo),
        )
        fila = await cur.fetchone()
        assert fila is not None
        return fila["id"]

    return _crear


def cuerpo_pedido(
    items: dict[UUID, str],
    *,
    cliente: UUID | None = None,
    tipo: str = "INMEDIATA",
    fecha: str | None = None,
) -> dict[str, object]:
    return {
        "cliente_id": str(cliente) if cliente else None,
        "tipo_entrega": tipo,
        "fecha_entrega": fecha,
        "items": [{"producto_id": str(p), "cantidad": c} for p, c in items.items()],
    }


async def post(client: AsyncClient, token: str, ruta: str, cuerpo: object = None) -> Response:
    return await client.post(f"/api/v1{ruta}", headers=auth(token), json=cuerpo or {})


async def crear_pedido(
    client: AsyncClient, token: str, items: dict[UUID, str], **kwargs: object
) -> dict[str, object]:
    res = await post(client, token, "/pedidos", cuerpo_pedido(items, **kwargs))  # type: ignore[arg-type]
    assert res.status_code == 201, res.text
    return dict(res.json())


async def pedido_confirmado(
    client: AsyncClient, token: str, items: dict[UUID, str], cliente: UUID, **kwargs: object
) -> dict[str, object]:
    """Crea y confirma; devuelve la respuesta de la confirmación."""
    pedido = await crear_pedido(client, token, items, cliente=cliente, **kwargs)
    res = await post(client, token, f"/pedidos/{pedido['id']}/confirmar")
    assert res.status_code == 200, res.text
    return dict(res.json())


async def mover_comanda(client: AsyncClient, token: str, comanda: object, estado: str) -> Response:
    return await post(client, token, f"/comandas/{comanda}/estado", {"estado": estado})
