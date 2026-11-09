"""GET /dashboard según el rol (CUS-19)."""

from datetime import date, datetime
from decimal import Decimal

from httpx import AsyncClient

from app.features.dashboard import service
from app.features.produccion.avance import LIMA
from tests.conftest import Conn, CrearToken, CrearUsuario, auth
from tests.features.inventario.conftest import (  # noqa: F401 (fixture)
    crear_producto,
    insertar_producto,
)

AHORA = datetime(2019, 5, 15, 12, tzinfo=LIMA)


async def _venta(conn: Conn, fecha: date, total: str) -> None:
    await conn.execute(
        "insert into public.ventas (fecha, total, fuente) values (%s, %s, 'HISTORICO')",
        (fecha, Decimal(total)),
    )


async def test_admin_ventas_del_mes_frente_al_mismo_tramo_del_mes_anterior(db_conn: Conn) -> None:
    await _venta(db_conn, date(2019, 5, 2), "300")
    await _venta(db_conn, date(2019, 5, 15), "100")
    await _venta(db_conn, date(2019, 4, 10), "200")
    await _venta(db_conn, date(2019, 4, 20), "999")  # después del día 15: no se compara

    d = await service.admin(AHORA)
    ventas = next(i for i in d.indicadores if i.id == "ventas_mes")
    assert (ventas.valor, ventas.variacion) == (400, 100.0)
    assert len(ventas.serie) == 15 and ventas.serie[1] == 300
    assert [i.id for i in d.indicadores] == [
        "ventas_mes",
        "pedidos_hoy",
        "comandas_pendientes",
        "materiales_bajo_minimo",
    ]
    assert [m.mes for m in d.ingresos_mensuales][-3:] == ["2019-03", "2019-04", "2019-05"]
    assert len(d.ingresos_mensuales) == 12
    assert d.ingresos_mensuales[-2].total == 1199


async def test_dashboard_por_rol(
    client: AsyncClient, crear_usuario: CrearUsuario, crear_token: CrearToken
) -> None:
    admin = crear_token(await crear_usuario(rol="ADMINISTRADOR"))
    res = await client.get("/api/v1/dashboard", headers=auth(admin))
    assert res.status_code == 200, res.text
    assert res.json()["rol"] == "ADMINISTRADOR"
    assert {"indicadores", "ingresos_mensuales", "produccion_vs_meta"} <= res.json().keys()

    trabajador = crear_token(await crear_usuario())
    res = await client.get("/api/v1/dashboard", headers=auth(trabajador))
    assert res.status_code == 200
    cuerpo = res.json()
    assert cuerpo["rol"] == "TRABAJADOR"
    assert {t["id"] for t in cuerpo["tareas"]} >= {"por_alistar", "lotes_en_proceso", "whatsapp"}
    # BR-004: ningún monto en el tablero del Trabajador.
    texto = res.text.lower()
    assert "total" not in texto and "precio" not in texto and "saldo" not in texto


async def test_dashboard_sin_sesion_401(client: AsyncClient) -> None:
    assert (await client.get("/api/v1/dashboard")).status_code == 401
