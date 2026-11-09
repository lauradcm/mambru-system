"""POST /ventas/importar: BR-030 (todo o nada, filas inválidas con número y motivo)."""

import io
from datetime import date, datetime, timedelta
from uuid import UUID, uuid4

import pytest
from httpx import AsyncClient
from openpyxl import Workbook, load_workbook

from app.core.errors import ImportacionInvalida
from app.features.reportes import lectura
from app.features.reportes.periodos import LIMA
from tests.conftest import Conn, auth
from tests.features.inventario.conftest import CrearItem
from tests.features.reportes.conftest import codigo_de

RUTA = "/api/v1/ventas/importar"


def _xlsx(filas: list[list[object]]) -> bytes:
    libro = Workbook()
    hoja = libro.active
    assert hoja is not None
    for f in filas:
        hoja.append(f)
    salida = io.BytesIO()
    libro.save(salida)
    return salida.getvalue()


async def _historicas(conn: Conn, producto: UUID) -> list[tuple[date, float]]:
    cur = await conn.execute(
        "select v.fecha, vi.cantidad from public.ventas v "
        "join public.venta_items vi on vi.venta_id = v.id "
        "where vi.producto_id = %s and v.fuente = 'HISTORICO' and v.pedido_id is null "
        "order by v.fecha",
        (producto,),
    )
    return [(f["fecha"], float(f["cantidad"])) for f in await cur.fetchall()]


def test_lectura_csv_con_punto_y_coma_y_encabezados_con_alias() -> None:
    contenido = "Fecha;Código de producto;Cantidad;Precio;Cliente\n2019-03-01;C-1;5;2,50;\n\n"
    filas = lectura.leer("ventas.csv", contenido.encode())
    assert filas == [
        (
            2,
            {
                "fecha": "2019-03-01",
                "codigo_producto": "C-1",
                "cantidad": "5",
                "precio_unitario": "2,50",
                "cliente": "",
            },
        ),
    ]


@pytest.mark.parametrize(
    ("nombre", "contenido", "motivo"),
    [
        ("ventas.txt", b"x", "El archivo debe ser .xlsx o .csv."),
        ("ventas.csv", b"", "El archivo está vacío."),
        (
            "ventas.csv",
            b"fecha,cantidad\n",
            "Faltan las columnas: codigo_producto, precio_unitario.",
        ),
        (
            "ventas.csv",
            b"fecha,codigo_producto,cantidad,precio_unitario\n",
            "El archivo no tiene ventas.",
        ),
        ("ventas.xlsx", b"no es excel", "No es un archivo de Excel válido (.xlsx)."),
    ],
)
def test_archivo_ilegible_se_rechaza(nombre: str, contenido: bytes, motivo: str) -> None:
    with pytest.raises(ImportacionInvalida) as error:
        lectura.leer(nombre, contenido)
    assert error.value.detalle == {"filas_invalidas": [{"fila": 1, "motivo": motivo}]}


async def test_br030_importacion_valida_csv(
    client: AsyncClient, db_conn: Conn, token_admin: str, crear_producto: CrearItem
) -> None:
    producto = await crear_producto()
    codigo = await codigo_de(db_conn, producto)
    csv = (
        "fecha,codigo_producto,cantidad,precio_unitario,cliente\n"
        f"2019-03-01,{codigo},10,2.50,\n"
        f"15/03/2019,{codigo.lower()},4,3,\n"
    )
    res = await client.post(
        RUTA, headers=auth(token_admin), files={"archivo": ("ventas.csv", csv.encode(), "text/csv")}
    )
    assert res.status_code == 200, res.text
    assert res.json() == {
        "importadas": 2,
        "total": 37.0,
        "desde": "2019-03-01",
        "hasta": "2019-03-15",
    }
    assert await _historicas(db_conn, producto) == [
        (date(2019, 3, 1), 10.0),
        (date(2019, 3, 15), 4.0),
    ]


async def test_br030_importacion_valida_xlsx_con_cliente_por_celular(
    client: AsyncClient, db_conn: Conn, token_admin: str, crear_producto: CrearItem
) -> None:
    producto = await crear_producto()
    celular = f"9{uuid4().int % 10**8:08d}"
    cur = await db_conn.execute(
        "insert into public.clientes (nombre, telefono) values ('Bodega import', %s) returning id",
        (f"+51{celular}",),
    )
    cliente = (await cur.fetchone() or {})["id"]
    contenido = _xlsx(
        [
            ["fecha", "codigo_producto", "cantidad", "precio_unitario", "cliente"],
            [
                datetime(2019, 4, 2),
                await codigo_de(db_conn, producto),
                6,
                1.5,
                f"{celular[:3]} {celular[3:6]} {celular[6:]}",
            ],
        ]
    )
    res = await client.post(
        RUTA, headers=auth(token_admin), files={"archivo": ("ventas.xlsx", contenido)}
    )
    assert res.status_code == 200, res.text
    cur = await db_conn.execute(
        "select v.cliente_id, v.total from public.ventas v join public.venta_items vi "
        "on vi.venta_id = v.id where vi.producto_id = %s",
        (producto,),
    )
    assert await cur.fetchall() == [{"cliente_id": cliente, "total": 9}]


async def test_br030_una_fila_invalida_no_importa_nada(
    client: AsyncClient, db_conn: Conn, token_admin: str, crear_producto: CrearItem
) -> None:
    producto = await crear_producto()
    codigo = await codigo_de(db_conn, producto)
    manana = datetime.now(LIMA).date() + timedelta(days=1)
    csv = (
        "fecha,codigo_producto,cantidad,precio_unitario,cliente\n"
        f"2019-03-01,{codigo},10,2.50,\n"
        f"2019-03-02,NO-EXISTE,1,1,\n"
        f"2019-03-03,{codigo},0,1,\n"
        f"31/02/2019,{codigo},1,1,\n"
        f"{manana},{codigo},1,1,\n"
        f"2019-03-04,{codigo},1,1.555,\n"
        f"2019-03-05,{codigo},1,1,Cliente Que No Existe\n"
        f"2019-03-06,{codigo},dos,1,\n"
    )
    res = await client.post(
        RUTA, headers=auth(token_admin), files={"archivo": ("ventas.csv", csv.encode())}
    )
    assert res.status_code == 422
    error = res.json()["error"]
    assert error["codigo"] == "IMPORTACION_INVALIDA"
    assert error["detalle"]["total_invalidas"] == 7
    motivos = {f["fila"]: f["motivo"] for f in error["detalle"]["filas_invalidas"]}
    assert motivos[3] == "El producto «NO-EXISTE» no existe."
    assert motivos[4] == "La cantidad debe ser mayor a 0."
    assert "no es válida" in motivos[5]
    assert "es futura" in motivos[6]
    assert motivos[7] == "El precio admite como máximo 2 decimales."
    assert "no está registrado" in motivos[8]
    assert motivos[9] == "La cantidad «dos» no es un número."
    assert 2 not in motivos
    assert await _historicas(db_conn, producto) == []


async def test_br004_trabajador_no_importa(client: AsyncClient, token_trabajador: str) -> None:
    res = await client.post(
        RUTA, headers=auth(token_trabajador), files={"archivo": ("v.csv", b"fecha\n")}
    )
    assert res.status_code == 403


async def test_plantilla_descargable(client: AsyncClient, token_admin: str) -> None:
    res = await client.get(f"{RUTA}/plantilla", headers=auth(token_admin))
    assert res.status_code == 200
    assert "plantilla-ventas-historicas.xlsx" in res.headers["content-disposition"]
    hoja = load_workbook(io.BytesIO(res.content)).worksheets[0]
    assert [c.value for c in hoja[1]] == list(lectura.COLUMNAS)
