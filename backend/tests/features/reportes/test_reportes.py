"""GET /reportes/{tipo} y exportación: agregaciones con datos fijos y comparación."""

import io
from datetime import date, datetime
from decimal import Decimal
from uuid import UUID, uuid4

import pytest
from httpx import AsyncClient
from openpyxl import load_workbook

from app.features.reportes.periodos import LIMA
from tests.conftest import Conn, CrearUsuario, auth
from tests.features.inventario.conftest import CrearItem
from tests.features.reportes.conftest import codigo_de, insertar_venta

MAYO_2019 = {"desde": "2019-05-01", "hasta": "2019-05-31"}
MAYO_2018 = {"comparar_desde": "2018-05-01", "comparar_hasta": "2018-05-31"}


def _fila(cuerpo: dict[str, object], codigo: str) -> dict[str, object]:
    return next(f for f in cuerpo["filas"] if f["codigo"] == codigo)  # type: ignore[attr-defined,index]


async def test_reporte_de_ventas_compara_dos_periodos_elegidos(
    client: AsyncClient, db_conn: Conn, token_admin: str, crear_producto: CrearItem
) -> None:
    producto = await crear_producto()
    await insertar_venta(db_conn, producto, date(2019, 5, 3), "10", "2")
    await insertar_venta(db_conn, producto, date(2019, 5, 10), "5", "2")
    await insertar_venta(db_conn, producto, date(2018, 5, 4), "3", "2")
    await insertar_venta(db_conn, producto, date(2019, 6, 1), "99", "2")  # fuera de ambos

    res = await client.get(
        "/api/v1/reportes/ventas", headers=auth(token_admin), params=MAYO_2019 | MAYO_2018
    )
    assert res.status_code == 200, res.text
    r = res.json()
    assert r["periodo"] == {"desde": "2019-05-01", "hasta": "2019-05-31"}
    assert r["comparado_con"] == {"desde": "2018-05-01", "hasta": "2018-05-31"}
    assert r["resumen"] == {
        "titulo": "Ingresos",
        "formato": "soles",
        "actual": 30.0,
        "anterior": 6.0,
        "variacion": 400.0,
    }
    assert len(r["series"]) == 31
    assert r["series"][2] == {"etiqueta": "03/05", "actual": 20.0, "anterior": 0.0}
    assert r["series"][3] == {"etiqueta": "04/05", "actual": 0.0, "anterior": 6.0}
    fila = _fila(r, await codigo_de(db_conn, producto))
    assert (fila["cantidad"], fila["total"]) == (15.0, 30.0)
    assert (fila["cantidad_anterior"], fila["total_anterior"]) == (3.0, 6.0)


async def _lote(
    conn: Conn, producto: UUID, uid: UUID, plan: str, hecho: str, fin: datetime
) -> None:
    await conn.execute(
        "insert into public.lotes (producto_id, origen, cantidad_planificada, cantidad_producida,"
        " causa_diferencia, estado, terminado_en, creado_por)"
        " values (%s, 'STOCK', %s, %s, 'prueba', 'TERMINADO', %s, %s)",
        (producto, Decimal(plan), Decimal(hecho), fin, uid),
    )


async def test_reporte_de_produccion_por_lotes_terminados_en_hora_de_lima(
    client: AsyncClient,
    db_conn: Conn,
    token_admin: str,
    crear_usuario: CrearUsuario,
    crear_producto: CrearItem,
) -> None:
    uid, producto = await crear_usuario(), await crear_producto()
    await _lote(db_conn, producto, uid, "100", "95", datetime(2019, 6, 10, 9, tzinfo=LIMA))
    await _lote(db_conn, producto, uid, "50", "50", datetime(2019, 6, 30, 23, 30, tzinfo=LIMA))
    await _lote(db_conn, producto, uid, "70", "70", datetime(2019, 7, 1, 0, 10, tzinfo=LIMA))
    await _lote(db_conn, producto, uid, "40", "40", datetime(2019, 5, 20, tzinfo=LIMA))

    params = {"desde": "2019-06-01", "hasta": "2019-06-30"}
    res = await client.get("/api/v1/reportes/produccion", headers=auth(token_admin), params=params)
    assert res.status_code == 200, res.text
    r = res.json()
    # Sin comparación elegida: los 30 días anteriores (2 al 31 de mayo).
    assert r["comparado_con"] == {"desde": "2019-05-02", "hasta": "2019-05-31"}
    assert (r["resumen"]["actual"], r["resumen"]["anterior"]) == (145.0, 40.0)
    fila = _fila(r, await codigo_de(db_conn, producto))
    assert fila == fila | {
        "lotes": 2,
        "planificado": 150.0,
        "producido": 145.0,
        "diferencia": 5.0,
        "producido_anterior": 40.0,
    }


async def test_reporte_de_mermas_por_item_y_causa(
    client: AsyncClient,
    db_conn: Conn,
    token_admin: str,
    crear_usuario: CrearUsuario,
    crear_producto: CrearItem,
) -> None:
    uid, producto = await crear_usuario(), await crear_producto(nombre="Caja merma test")
    for cantidad, causa, cuando in (
        ("2", "Humedad", datetime(2019, 7, 5, 10, tzinfo=LIMA)),
        ("3", "Humedad", datetime(2019, 7, 6, 10, tzinfo=LIMA)),
        ("1", "Golpe", datetime(2019, 7, 6, 11, tzinfo=LIMA)),
        ("4", "Humedad", datetime(2019, 6, 20, tzinfo=LIMA)),
    ):
        await db_conn.execute(
            "insert into public.mermas (tipo_item, producto_id, cantidad, causa, creado_por,"
            " creado_en) values ('PRODUCTO', %s, %s, %s, %s, %s)",
            (producto, Decimal(cantidad), causa, uid, cuando),
        )
    params = {
        "desde": "2019-07-01",
        "hasta": "2019-07-31",
        "comparar_desde": "2019-06-01",
        "comparar_hasta": "2019-06-30",
    }
    res = await client.get("/api/v1/reportes/mermas", headers=auth(token_admin), params=params)
    r = res.json()
    assert (r["resumen"]["actual"], r["resumen"]["anterior"]) == (3.0, 1.0)
    mias = {f["causa"]: f for f in r["filas"] if f["nombre"] == "Caja merma test"}
    assert mias["Humedad"] == mias["Humedad"] | {
        "registros": 2,
        "cantidad": 5.0,
        "cantidad_anterior": 4.0,
        "unidad": "unidad",
    }
    assert (mias["Golpe"]["registros"], mias["Golpe"]["cantidad"]) == (1, 1.0)


async def test_reporte_de_inventario_con_ajustes_visibles(
    client: AsyncClient,
    db_conn: Conn,
    token_admin: str,
    crear_usuario: CrearUsuario,
    crear_material: CrearItem,
) -> None:
    uid = await crear_usuario()
    material = await crear_material(stock="3", minimo="10", nombre="Material inventario test")
    cuando = datetime(2019, 8, 2, 10, tzinfo=LIMA)
    for tipo, cantidad, motivo in (
        ("ENTRADA", "5", None),
        ("SALIDA", "2", None),
        ("AJUSTE", "1", "Conteo"),
    ):
        await db_conn.execute(
            "insert into public.movimientos_inventario (tipo_item, material_id, tipo, cantidad,"
            " stock_resultante, motivo, origen, creado_por, creado_en)"
            " values ('MATERIAL', %s, %s, %s, 3, %s, 'AJUSTE', %s, %s)",
            (material, tipo, Decimal(cantidad), motivo, uid, cuando),
        )
    params = {"desde": "2019-08-01", "hasta": "2019-08-31"}
    res = await client.get("/api/v1/reportes/inventario", headers=auth(token_admin), params=params)
    r = res.json()
    assert r["resumen"]["actual"] == 3.0
    fila = next(f for f in r["filas"] if f["nombre"] == "Material inventario test")
    assert fila == fila | {
        "tipo": "MATERIAL",
        "stock_actual": 3.0,
        "stock_minimo": 10.0,
        "bajo_minimo": True,
        "entradas": 5.0,
        "salidas": 2.0,
        "ajustes": 1,
        "movimientos": 3,
    }


async def test_tipo_desconocido_404(client: AsyncClient, token_admin: str) -> None:
    res = await client.get("/api/v1/reportes/clientes", headers=auth(token_admin))
    assert res.status_code == 404
    assert res.json()["error"]["detalle"]["tipos"] == [
        "inventario",
        "produccion",
        "ventas",
        "mermas",
    ]


async def test_exportar_a_excel_y_pdf(
    client: AsyncClient, db_conn: Conn, token_admin: str, crear_producto: CrearItem
) -> None:
    producto = await crear_producto(nombre="Caja ñandú exportación")
    await insertar_venta(db_conn, producto, date(2019, 5, 3), "10", "2")
    ruta = "/api/v1/reportes/ventas/exportar"
    res = await client.get(ruta, headers=auth(token_admin), params=MAYO_2019 | {"formato": "xlsx"})
    assert res.status_code == 200
    assert res.headers["content-type"].startswith("application/vnd.openxmlformats")
    assert "reporte-ventas-2019-05-01-a-2019-05-31.xlsx" in res.headers["content-disposition"]
    hoja = load_workbook(io.BytesIO(res.content)).worksheets[0]
    filas = [list(f) for f in hoja.iter_rows(min_row=6, values_only=True)]
    assert [await codigo_de(db_conn, producto), "Caja ñandú exportación", 10, 20] in [
        f[:4] for f in filas
    ]

    res = await client.get(ruta, headers=auth(token_admin), params=MAYO_2019 | {"formato": "pdf"})
    assert res.status_code == 200
    assert res.headers["content-type"] == "application/pdf"
    assert res.content.startswith(b"%PDF")


@pytest.mark.parametrize(
    "ruta",
    [
        "/api/v1/reportes/ventas",
        "/api/v1/reportes/inventario",
        "/api/v1/reportes/produccion",
        "/api/v1/reportes/mermas",
        "/api/v1/reportes/ventas/exportar?formato=pdf",
        "/api/v1/ventas/importar/plantilla",
        f"/api/v1/demanda/{uuid4()}",
    ],
)
async def test_br004_trabajador_recibe_403(
    client: AsyncClient, token_trabajador: str, ruta: str
) -> None:
    res = await client.get(ruta, headers=auth(token_trabajador))
    assert res.status_code == 403
    assert res.json()["error"]["codigo"] == "SIN_PERMISO"
