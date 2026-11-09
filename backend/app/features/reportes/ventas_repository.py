"""SQL del histórico de ventas: catálogo para validar, inserción por lotes y ventas por mes."""

from datetime import date
from decimal import Decimal
from uuid import UUID, uuid4

from psycopg.rows import DictRow

from app.features.reportes.repository import Conn
from app.features.reportes.validacion import Catalogo, Venta


async def catalogo(conn: Conn) -> Catalogo:
    cur = await conn.execute("select id, upper(codigo) as codigo from public.productos")
    productos = {f["codigo"]: f["id"] for f in await cur.fetchall()}
    cur = await conn.execute(
        "select id, telefono, lower(trim(nombre)) as nombre,"
        " count(*) over (partition by lower(trim(nombre))) as repetidos "
        "from public.clientes where activo"
    )
    clientes = await cur.fetchall()
    return Catalogo(
        productos=productos,
        clientes_por_telefono={f["telefono"]: f["id"] for f in clientes if f["telefono"]},
        # Un nombre repetido es ambiguo: esas filas deben usar el celular.
        clientes_por_nombre={f["nombre"]: f["id"] for f in clientes if f["repetidos"] == 1},
    )


async def insertar_historico(conn: Conn, ventas: list[Venta]) -> None:
    """Una venta HISTORICO por fila del archivo (Q-77), insertadas por lotes."""
    ids = [uuid4() for _ in ventas]
    async with conn.cursor() as cur:
        await cur.executemany(
            "insert into public.ventas (id, cliente_id, fecha, total, fuente) "
            "values (%s, %s, %s, %s, 'HISTORICO')",
            [
                (
                    i,
                    v.cliente_id,
                    v.fecha,
                    (v.cantidad * v.precio_unitario).quantize(Decimal("0.01")),
                )
                for i, v in zip(ids, ventas, strict=True)
            ],
        )
        await cur.executemany(
            "insert into public.venta_items (venta_id, producto_id, cantidad, precio_unitario) "
            "values (%s, %s, %s, %s)",
            [
                (i, v.producto_id, v.cantidad, v.precio_unitario)
                for i, v in zip(ids, ventas, strict=True)
            ],
        )


async def ejemplos_de_productos(conn: Conn) -> list[tuple[str, float]]:
    cur = await conn.execute(
        "select codigo, precio_venta from public.productos where activo order by codigo limit 2"
    )
    return [(f["codigo"], float(f["precio_venta"])) for f in await cur.fetchall()]


async def producto(conn: Conn, producto_id: UUID) -> DictRow | None:
    cur = await conn.execute(
        "select id, nombre from public.productos where id = %(id)s", {"id": producto_id}
    )
    return await cur.fetchone()


async def unidades_por_mes(
    conn: Conn, producto_id: UUID, desde: date, hasta: date
) -> dict[date, Decimal]:
    """Unidades vendidas por mes (primer día del mes) en [desde, hasta)."""
    cur = await conn.execute(
        "select date_trunc('month', v.fecha)::date as mes, sum(vi.cantidad) as unidades "
        "from public.venta_items vi join public.ventas v on v.id = vi.venta_id "
        "where vi.producto_id = %(id)s and v.fecha >= %(desde)s and v.fecha < %(hasta)s "
        "group by 1",
        {"id": producto_id, "desde": desde, "hasta": hasta},
    )
    return {f["mes"]: f["unidades"] for f in await cur.fetchall()}


async def meta_mensual(conn: Conn, producto_id: UUID, hoy: date) -> Decimal | None:
    cur = await conn.execute(
        "select cantidad from public.metas_produccion "
        "where producto_id = %(id)s and periodo = 'MENSUAL' and vigente_desde <= %(hoy)s "
        "order by vigente_desde desc limit 1",
        {"id": producto_id, "hoy": hoy},
    )
    fila = await cur.fetchone()
    return fila["cantidad"] if fila else None
