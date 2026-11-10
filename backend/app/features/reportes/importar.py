"""Importación del histórico de ventas (RF-31, CUS-31, BR-030)."""

from datetime import datetime

from app.core import db
from app.core.errors import ImportacionInvalida
from app.features.reportes import lectura, ventas_repository
from app.features.reportes.periodos import hoy_lima
from app.features.reportes.schemas import ImportacionOut
from app.features.reportes.validacion import validar

# Las filas inválidas que se devuelven; el total va aparte para no inflar la respuesta.
MAX_INVALIDAS = 200
MAX_BYTES = 5 * 1024 * 1024


async def importar(nombre: str, contenido: bytes, ahora: datetime | None = None) -> ImportacionOut:
    """BR-030: valida todas las filas; si una falla no inserta nada y devuelve cuáles y por
    qué. Si todas pasan, inserta las ventas con fuente HISTORICO en una transacción."""
    if len(contenido) > MAX_BYTES:
        raise ImportacionInvalida(
            "El archivo es muy grande.",
            {"filas_invalidas": [{"fila": 1, "motivo": "El archivo pesa más de 5 MB."}]},
        )
    filas = lectura.leer(nombre, contenido)
    async with db.transaction() as conn:
        catalogo = await ventas_repository.catalogo(conn)
        ventas, invalidas = validar(filas, catalogo, hoy_lima(ahora))
        if invalidas:
            raise ImportacionInvalida(
                f"Se encontraron {len(invalidas)} filas con errores; no se importó ninguna.",
                {"total_invalidas": len(invalidas), "filas_invalidas": invalidas[:MAX_INVALIDAS]},
            )
        await ventas_repository.insertar_historico(conn, ventas)
    return ImportacionOut(
        importadas=len(ventas),
        total=float(sum(v.cantidad * v.precio_unitario for v in ventas)),
        desde=min(v.fecha for v in ventas),
        hasta=max(v.fecha for v in ventas),
    )


async def plantilla() -> bytes:
    async with db.transaction() as conn:
        ejemplos = await ventas_repository.ejemplos_de_productos(conn)
    return lectura.plantilla(ejemplos)
