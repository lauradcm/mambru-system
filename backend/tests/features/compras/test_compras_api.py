"""POST /compras: total del servidor (BR-029), permisos (BR-004) y proveedor/materiales."""

from httpx import AsyncClient

from tests.conftest import Conn, CrearToken, CrearUsuario, auth
from tests.features.compras.conftest import CrearProveedor, material_nuevo

RUTA = "/api/v1/compras"


async def test_br029_total_lo_calcula_el_servidor(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_proveedor: CrearProveedor,
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    hojas, cinta = await material_nuevo(db_conn), await material_nuevo(db_conn)
    proveedor = await crear_proveedor(hojas, cinta)
    cuerpo = {
        "proveedor_id": str(proveedor),
        "items": [
            {"material_id": str(hojas), "cantidad": "100", "precio_unitario": "0.0450"},
            {"material_id": str(cinta), "cantidad": "3", "precio_unitario": "1.2345"},
        ],
        "total": 1,  # se ignora: el cliente no decide el total
    }
    res = await client.post(RUTA, headers=auth(crear_token(admin)), json=cuerpo)
    assert res.status_code == 201, res.text
    compra = res.json()
    # 100 * 0.045 + 3 * 1.2345 = 8.2035 → 8.20
    assert compra["total"] == 8.2
    assert compra["estado"] == "PENDIENTE"
    assert compra["codigo"].startswith("COMP-")
    assert compra["creado_por"] == str(admin)
    assert len(compra["items"]) == 2


async def test_br004_trabajador_no_registra_compras(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_proveedor: CrearProveedor,
) -> None:
    trabajador = await crear_usuario(rol="TRABAJADOR")
    material = await material_nuevo(db_conn)
    proveedor = await crear_proveedor(material)
    cuerpo = {
        "proveedor_id": str(proveedor),
        "items": [{"material_id": str(material), "cantidad": "1", "precio_unitario": "1"}],
    }
    res = await client.post(RUTA, headers=auth(crear_token(trabajador)), json=cuerpo)
    assert res.status_code == 403
    assert res.json()["error"]["codigo"] == "SIN_PERMISO"


async def test_material_que_el_proveedor_no_ofrece_responde_400(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_proveedor: CrearProveedor,
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    ofrecido, otro = await material_nuevo(db_conn), await material_nuevo(db_conn)
    proveedor = await crear_proveedor(ofrecido)
    cuerpo = {
        "proveedor_id": str(proveedor),
        "items": [{"material_id": str(otro), "cantidad": "1", "precio_unitario": "1"}],
    }
    res = await client.post(RUTA, headers=auth(crear_token(admin)), json=cuerpo)
    assert res.status_code == 400
    assert "no ofrece" in res.json()["error"]["mensaje"]


async def test_material_repetido_o_evidencia_ajena_responde_422(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_proveedor: CrearProveedor,
) -> None:
    admin = await crear_usuario(rol="ADMINISTRADOR")
    material = await material_nuevo(db_conn)
    proveedor = await crear_proveedor(material)
    item = {"material_id": str(material), "cantidad": "1", "precio_unitario": "1"}
    repetido = {"proveedor_id": str(proveedor), "items": [item, item]}
    ajena = {
        "proveedor_id": str(proveedor),
        "items": [item],
        "evidencia_path": "cotizaciones/x.jpg",
    }
    for cuerpo in (repetido, ajena):
        res = await client.post(RUTA, headers=auth(crear_token(admin)), json=cuerpo)
        assert res.status_code == 422, cuerpo
