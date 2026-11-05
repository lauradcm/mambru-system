"""POST /compras/{id}/recepciones: BR-007 (estado), BR-008 (entrada de inventario), excesos."""

from decimal import Decimal
from uuid import UUID

from httpx import AsyncClient

from tests.conftest import Conn, CrearToken, CrearUsuario, auth
from tests.features.compras.conftest import CrearCompra, CrearProveedor, material_nuevo
from tests.features.inventario.conftest import contar, stock_de


async def _escenario(
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_proveedor: CrearProveedor,
    crear_compra: CrearCompra,
) -> tuple[UUID, UUID, UUID]:
    """Compra de 100 unidades de un material con stock 10. Devuelve (trabajador, compra, mat)."""
    admin = await crear_usuario(rol="ADMINISTRADOR")
    trabajador = await crear_usuario(rol="TRABAJADOR")
    material = await material_nuevo(db_conn, stock="10")
    proveedor = await crear_proveedor(material)
    compra = await crear_compra(proveedor, admin, {material: "100"})
    return trabajador, compra, material


def _ruta(compra: UUID) -> str:
    return f"/api/v1/compras/{compra}/recepciones"


def _cuerpo(material: UUID, cantidad: str, confirmar: bool = False) -> dict[str, object]:
    return {
        "items": [{"material_id": str(material), "cantidad": cantidad}],
        "confirmar_exceso": confirmar,
    }


async def _estado(conn: Conn, compra: UUID) -> str:
    cur = await conn.execute("select estado from public.compras where id = %s", (compra,))
    fila = await cur.fetchone()
    assert fila is not None
    return str(fila["estado"])


async def test_br007_br008_recepcion_parcial_queda_parcial_y_suma_stock(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_proveedor: CrearProveedor,
    crear_compra: CrearCompra,
) -> None:
    trabajador, compra, material = await _escenario(
        db_conn, crear_usuario, crear_proveedor, crear_compra
    )
    res = await client.post(
        _ruta(compra), headers=auth(crear_token(trabajador)), json=_cuerpo(material, "60")
    )
    assert res.status_code == 201, res.text
    cuerpo = res.json()
    assert cuerpo["estado_compra"] == "PARCIAL"
    assert cuerpo["observacion"] is None
    assert (await stock_de(db_conn, "materiales", material))["stock_actual"] == 70
    cur = await db_conn.execute(
        "select tipo, origen, origen_id, cantidad, creado_por from public.movimientos_inventario "
        "where material_id = %s",
        (material,),
    )
    movimiento = await cur.fetchone()
    assert movimiento is not None
    assert (movimiento["tipo"], movimiento["origen"]) == ("ENTRADA", "COMPRA")
    assert str(movimiento["origen_id"]) == cuerpo["recepcion_id"]
    assert movimiento["cantidad"] == 60
    assert movimiento["creado_por"] == trabajador


async def test_br007_recibir_el_resto_deja_la_compra_recibida(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_proveedor: CrearProveedor,
    crear_compra: CrearCompra,
) -> None:
    trabajador, compra, material = await _escenario(
        db_conn, crear_usuario, crear_proveedor, crear_compra
    )
    token = auth(crear_token(trabajador))
    await client.post(_ruta(compra), headers=token, json=_cuerpo(material, "60"))
    res = await client.post(_ruta(compra), headers=token, json=_cuerpo(material, "40"))
    assert res.status_code == 201, res.text
    assert res.json()["estado_compra"] == "RECIBIDA"
    assert await _estado(db_conn, compra) == "RECIBIDA"
    assert (await stock_de(db_conn, "materiales", material))["stock_actual"] == 110
    sql = "select count(*) from public.recepciones where compra_id = %s"
    assert await contar(db_conn, sql, compra) == 2


async def test_br007_exceso_sin_confirmar_responde_400_sin_cambios(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_proveedor: CrearProveedor,
    crear_compra: CrearCompra,
) -> None:
    trabajador, compra, material = await _escenario(
        db_conn, crear_usuario, crear_proveedor, crear_compra
    )
    res = await client.post(
        _ruta(compra), headers=auth(crear_token(trabajador)), json=_cuerpo(material, "120")
    )
    assert res.status_code == 400
    error = res.json()["error"]
    assert error["codigo"] == "REGLA_NEGOCIO"
    assert "faltaban 100" in error["detalle"]["excesos"][0]
    assert await _estado(db_conn, compra) == "PENDIENTE"
    assert (await stock_de(db_conn, "materiales", material))["stock_actual"] == 10
    sql = "select count(*) from public.recepciones where compra_id = %s"
    assert await contar(db_conn, sql, compra) == 0


async def test_br007_exceso_confirmado_queda_en_observacion(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_proveedor: CrearProveedor,
    crear_compra: CrearCompra,
) -> None:
    trabajador, compra, material = await _escenario(
        db_conn, crear_usuario, crear_proveedor, crear_compra
    )
    res = await client.post(
        _ruta(compra),
        headers=auth(crear_token(trabajador)),
        json=_cuerpo(material, "120", confirmar=True),
    )
    assert res.status_code == 201, res.text
    assert res.json()["estado_compra"] == "RECIBIDA"
    cur = await db_conn.execute(
        "select observacion from public.recepciones where compra_id = %s", (compra,)
    )
    fila = await cur.fetchone()
    assert fila is not None
    assert "se recibieron 120 pliego y faltaban 100" in fila["observacion"]
    assert (await stock_de(db_conn, "materiales", material))["stock_actual"] == 130
    cur = await db_conn.execute(
        "select cantidad_recibida from public.compra_items where compra_id = %s", (compra,)
    )
    item = await cur.fetchone()
    assert item is not None and item["cantidad_recibida"] == Decimal("120")


async def test_br007_compra_recibida_no_admite_mas_recepciones(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_proveedor: CrearProveedor,
    crear_compra: CrearCompra,
) -> None:
    trabajador, compra, material = await _escenario(
        db_conn, crear_usuario, crear_proveedor, crear_compra
    )
    token = auth(crear_token(trabajador))
    await client.post(_ruta(compra), headers=token, json=_cuerpo(material, "100"))
    res = await client.post(_ruta(compra), headers=token, json=_cuerpo(material, "1", True))
    assert res.status_code == 400
    assert "ya se recibió por completo" in res.json()["error"]["mensaje"]
    assert (await stock_de(db_conn, "materiales", material))["stock_actual"] == 110


async def test_material_ajeno_a_la_compra_responde_400(
    client: AsyncClient,
    db_conn: Conn,
    crear_usuario: CrearUsuario,
    crear_token: CrearToken,
    crear_proveedor: CrearProveedor,
    crear_compra: CrearCompra,
) -> None:
    trabajador, compra, _ = await _escenario(db_conn, crear_usuario, crear_proveedor, crear_compra)
    otro = await material_nuevo(db_conn)
    res = await client.post(
        _ruta(compra), headers=auth(crear_token(trabajador)), json=_cuerpo(otro, "1")
    )
    assert res.status_code == 400
    assert (await stock_de(db_conn, "materiales", otro))["stock_actual"] == 0
