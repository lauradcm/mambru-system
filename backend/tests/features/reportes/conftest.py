from datetime import date
from decimal import Decimal
from uuid import UUID, uuid4

import pytest

from tests.conftest import Conn, CrearToken, CrearUsuario
from tests.features.inventario.conftest import (  # noqa: F401 (fixtures reutilizados)
    crear_material,
    crear_producto,
    insertar_material,
    insertar_producto,
)

# Los datos fijos de los tests van en 2019, antes del negocio en el sistema: así la base
# en la nube (seed y pruebas manuales) no altera los totales.
ANIO = 2019


async def insertar_venta(
    conn: Conn, producto: UUID, fecha: date, cantidad: str, precio: str = "1"
) -> UUID:
    vid = uuid4()
    total = Decimal(cantidad) * Decimal(precio)
    await conn.execute(
        "insert into public.ventas (id, fecha, total, fuente) values (%s, %s, %s, 'HISTORICO')",
        (vid, fecha, total),
    )
    await conn.execute(
        "insert into public.venta_items (venta_id, producto_id, cantidad, precio_unitario) "
        "values (%s, %s, %s, %s)",
        (vid, producto, Decimal(cantidad), Decimal(precio)),
    )
    return vid


async def codigo_de(conn: Conn, producto: UUID) -> str:
    cur = await conn.execute("select codigo from public.productos where id = %s", (producto,))
    fila = await cur.fetchone()
    assert fila is not None
    return str(fila["codigo"])


@pytest.fixture
async def token_admin(crear_usuario: CrearUsuario, crear_token: CrearToken) -> str:
    return crear_token(await crear_usuario(rol="ADMINISTRADOR"))


@pytest.fixture
async def token_trabajador(crear_usuario: CrearUsuario, crear_token: CrearToken) -> str:
    return crear_token(await crear_usuario())
