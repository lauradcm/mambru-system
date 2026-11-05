"""GET /compras/pendientes: RNF-02 / BR-004, ni el esquema ni la respuesta tienen precios."""

from typing import Any

from httpx import AsyncClient

from app.main import app
from tests.conftest import Conn, CrearToken, CrearUsuario, auth
from tests.features.compras.conftest import CrearCompra, CrearProveedor, material_nuevo

RUTA = "/api/v1/compras/pendientes"
PROHIBIDAS = ("precio", "total")


def _claves(valor: Any) -> set[str]:
    """Todas las claves de un JSON anidado."""
    if isinstance(valor, dict):
        return set(valor) | {c for v in valor.values() for c in _claves(v)}
    if isinstance(valor, list):
        return {c for v in valor for c in _claves(v)}
    return set()


def _esquema_respuesta() -> dict[str, Any]:
    openapi = app.openapi()
    respuesta = openapi["paths"][RUTA]["get"]["responses"]["200"]["content"]["application/json"]
    # Se resuelven los $ref para revisar también los esquemas anidados (ítems).
    nombres = {"CompraPendienteOut", "PendienteItemOut"}
    assert respuesta["schema"]["items"]["$ref"].endswith("CompraPendienteOut")
    return {n: openapi["components"]["schemas"][n] for n in nombres}


def test_rnf02_esquema_de_pendientes_sin_precios() -> None:
    for nombre, esquema in _esquema_respuesta().items():
        propiedades = set(esquema["properties"])
        for prohibida in PROHIBIDAS:
            assert not any(prohibida in p for p in propiedades), (nombre, propiedades)


async def test_rnf02_respuesta_de_pendientes_sin_precios(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_proveedor: CrearProveedor,
    crear_compra: CrearCompra,
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    trabajador = await crear_usuario(rol="TRABAJADOR")
    material = await material_nuevo(db_conn)
    compra = await crear_compra(await crear_proveedor(material), admin, {material: "100"})

    res = await client.get(RUTA, headers=auth(crear_token(trabajador)))
    assert res.status_code == 200, res.text
    cuerpo = res.json()
    claves = _claves(cuerpo)
    for prohibida in PROHIBIDAS:
        assert not any(prohibida in c for c in claves), claves

    mia = next(c for c in cuerpo if c["id"] == str(compra))
    assert mia["estado"] == "PENDIENTE"
    assert mia["items"] == [
        {
            "material_id": str(material),
            "nombre": "Cartulina de compra",
            "unidad": "pliego",
            "cantidad": 100,
            "cantidad_recibida": 0,
        }
    ]


async def test_pendientes_exige_sesion(client: AsyncClient) -> None:
    res = await client.get(RUTA)
    assert res.status_code == 401
