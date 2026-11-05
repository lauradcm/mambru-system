"""Service de inventario: BR-009, BR-010, BR-011, BR-012."""

from decimal import Decimal

import pytest

from app.core.errors import NoEncontrado, ReglaNegocio, StockInsuficiente
from app.features.inventario import service
from app.features.inventario.schemas import OrigenMovimiento, TipoItem, TipoMovimiento
from tests.conftest import Conn, CrearUsuario
from tests.features.inventario.conftest import CrearItem, contar, stock_de

MAT, PRD = TipoItem.MATERIAL, TipoItem.PRODUCTO
COMPRA = OrigenMovimiento.COMPRA


async def test_br010_entrada_suma_stock_y_registra_movimiento(
    db_conn: Conn, crear_usuario: CrearUsuario, crear_material: CrearItem
) -> None:
    usuario = await crear_usuario()
    material = await crear_material(stock="10")
    mov = await service.entrada(db_conn, MAT, material, Decimal("5.5"), COMPRA, None, usuario)
    assert mov.tipo is TipoMovimiento.ENTRADA
    assert mov.stock_resultante == Decimal("15.5")
    assert mov.creado_por == usuario
    assert (await stock_de(db_conn, "materiales", material))["stock_actual"] == Decimal("15.5")


async def test_br009_salida_resta_stock(
    db_conn: Conn, crear_usuario: CrearUsuario, crear_material: CrearItem
) -> None:
    usuario = await crear_usuario()
    material = await crear_material(stock="10")
    mov = await service.salida(
        db_conn, MAT, material, Decimal("10"), OrigenMovimiento.CONSUMO, None, usuario
    )
    assert mov.tipo is TipoMovimiento.SALIDA
    assert mov.stock_resultante == 0


async def test_br009_salida_mayor_al_stock_lanza_409_sin_cambios(
    db_conn: Conn, crear_usuario: CrearUsuario, crear_material: CrearItem
) -> None:
    usuario = await crear_usuario()
    material = await crear_material(stock="3")
    with pytest.raises(StockInsuficiente) as exc:
        await service.salida(db_conn, MAT, material, Decimal("4"), COMPRA, None, usuario)
    assert exc.value.status_code == 409
    assert exc.value.detalle["disponible"] == Decimal("3")
    assert (await stock_de(db_conn, "materiales", material))["stock_actual"] == 3
    sql = "select count(*) from public.movimientos_inventario where material_id = %s"
    assert await contar(db_conn, sql, material) == 0


async def test_br011_salida_de_producto_no_toca_lo_reservado(
    db_conn: Conn, crear_usuario: CrearUsuario, crear_producto: CrearItem
) -> None:
    usuario = await crear_usuario()
    producto = await crear_producto(stock="10", reservado="8")
    with pytest.raises(StockInsuficiente) as exc:
        await service.salida(db_conn, PRD, producto, Decimal("3"), COMPRA, None, usuario)
    assert exc.value.detalle["disponible"] == Decimal("2")


async def test_salida_de_item_inexistente_responde_404(
    db_conn: Conn, crear_usuario: CrearUsuario
) -> None:
    usuario = await crear_usuario()
    with pytest.raises(NoEncontrado):
        await service.salida(db_conn, MAT, usuario, Decimal("1"), COMPRA, None, usuario)


async def test_br010_ajuste_fija_el_conteo_y_guarda_la_diferencia(
    db_conn: Conn, crear_usuario: CrearUsuario, crear_material: CrearItem
) -> None:
    usuario = await crear_usuario()
    material = await crear_material(stock="10")
    mov = await service.ajuste(db_conn, MAT, material, Decimal("7"), "Conteo físico", usuario)
    assert (mov.tipo, mov.cantidad, mov.stock_resultante) == (TipoMovimiento.AJUSTE, 3, 7)
    assert mov.origen is OrigenMovimiento.AJUSTE
    assert mov.motivo == "Conteo físico"


@pytest.mark.parametrize("motivo", [None, "", "   "])
async def test_br010_ajuste_sin_motivo_se_rechaza(
    db_conn: Conn, crear_usuario: CrearUsuario, crear_material: CrearItem, motivo: str | None
) -> None:
    usuario = await crear_usuario()
    material = await crear_material(stock="10")
    with pytest.raises(ReglaNegocio):
        await service.ajuste(db_conn, MAT, material, Decimal("7"), motivo, usuario)
    assert (await stock_de(db_conn, "materiales", material))["stock_actual"] == 10


async def test_br009_ajuste_no_baja_de_lo_reservado(
    db_conn: Conn, crear_usuario: CrearUsuario, crear_producto: CrearItem
) -> None:
    usuario = await crear_usuario()
    producto = await crear_producto(stock="10", reservado="6")
    with pytest.raises(ReglaNegocio):
        await service.ajuste(db_conn, PRD, producto, Decimal("5"), "Conteo", usuario)


async def test_br011_reservar_y_liberar_no_mueven_el_stock_fisico(
    db_conn: Conn, crear_producto: CrearItem
) -> None:
    producto = await crear_producto(stock="10")
    assert await service.reservar(db_conn, producto, Decimal("4")) == Decimal("4")
    assert await stock_de(db_conn, "productos", producto) == {
        "stock_actual": 10,
        "stock_reservado": 4,
    }
    await service.liberar(db_conn, producto, Decimal("3"))
    assert (await stock_de(db_conn, "productos", producto))["stock_reservado"] == 1
    sql = "select count(*) from public.movimientos_inventario where producto_id = %s"
    assert await contar(db_conn, sql, producto) == 0


async def test_br009_reservar_mas_del_disponible_lanza_409(
    db_conn: Conn, crear_producto: CrearItem
) -> None:
    producto = await crear_producto(stock="10", reservado="7")
    with pytest.raises(StockInsuficiente) as exc:
        await service.reservar(db_conn, producto, Decimal("4"))
    assert exc.value.detalle["disponible"] == Decimal("3")
    assert (await stock_de(db_conn, "productos", producto))["stock_reservado"] == 7


async def test_br009_liberar_mas_de_lo_reservado_se_rechaza(
    db_conn: Conn, crear_producto: CrearItem
) -> None:
    producto = await crear_producto(stock="10", reservado="2")
    with pytest.raises(ReglaNegocio):
        await service.liberar(db_conn, producto, Decimal("3"))


async def test_br012_bajar_del_minimo_crea_una_sola_alerta(
    db_conn: Conn, crear_usuario: CrearUsuario, crear_material: CrearItem
) -> None:
    usuario = await crear_usuario()
    material = await crear_material(stock="20", minimo="10", nombre="Pegamento de prueba")
    sql = "select count(*) from public.alertas where ref_id = %s and not leida"

    await service.salida(db_conn, MAT, material, Decimal("5"), COMPRA, None, usuario)
    assert await contar(db_conn, sql, material) == 0  # 15 sigue sobre el mínimo

    await service.salida(db_conn, MAT, material, Decimal("8"), COMPRA, None, usuario)
    await service.salida(db_conn, MAT, material, Decimal("1"), COMPRA, None, usuario)
    await service.ajuste(db_conn, MAT, material, Decimal("2"), "Conteo", usuario)
    assert await contar(db_conn, sql, material) == 1

    cur = await db_conn.execute("select mensaje from public.alertas where ref_id = %s", (material,))
    fila = await cur.fetchone()
    assert fila is not None
    esperado = "Pegamento de prueba está bajo su mínimo: quedan 7 pliego (mínimo 10)."
    assert fila["mensaje"] == esperado


async def test_br012_alerta_leida_permite_una_nueva(
    db_conn: Conn, crear_usuario: CrearUsuario, crear_material: CrearItem
) -> None:
    usuario = await crear_usuario()
    material = await crear_material(stock="20", minimo="10")
    await service.salida(db_conn, MAT, material, Decimal("15"), COMPRA, None, usuario)
    await db_conn.execute("update public.alertas set leida = true where ref_id = %s", (material,))
    await service.salida(db_conn, MAT, material, Decimal("1"), COMPRA, None, usuario)
    sql = "select count(*) from public.alertas where ref_id = %s"
    assert await contar(db_conn, sql, material) == 2


async def test_cantidad_cero_se_rechaza(
    db_conn: Conn, crear_usuario: CrearUsuario, crear_material: CrearItem
) -> None:
    usuario = await crear_usuario()
    material = await crear_material(stock="5")
    with pytest.raises(ReglaNegocio):
        await service.entrada(db_conn, MAT, material, Decimal("0"), COMPRA, None, usuario)
