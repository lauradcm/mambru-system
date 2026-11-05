import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from psycopg import AsyncConnection
from psycopg.rows import DictRow, dict_row
from psycopg_pool import AsyncConnectionPool

logger = logging.getLogger(__name__)

_pool: AsyncConnectionPool[AsyncConnection[DictRow]] | None = None


async def open_pool(database_url: str) -> None:
    """Abre el pool en el `lifespan`. Sin `DATABASE_URL` la API arranca igual (fase 0)."""
    global _pool
    if not database_url:
        logger.warning("DATABASE_URL vacío: la API arranca sin conexión a la base de datos.")
        return
    _pool = AsyncConnectionPool(
        database_url,
        min_size=1,
        max_size=10,
        open=False,
        connection_class=AsyncConnection[DictRow],
        # prepare_threshold=None: el pooler de Supabase en modo transacción no admite
        # sentencias preparadas entre transacciones.
        kwargs={"row_factory": dict_row, "prepare_threshold": None},
    )
    # wait=False: no bloquea el arranque si la base aún no responde; el pool reintenta solo.
    await _pool.open(wait=False)


async def close_pool() -> None:
    global _pool
    if _pool is not None:
        await _pool.close()
        _pool = None


def get_pool() -> AsyncConnectionPool[AsyncConnection[DictRow]]:
    if _pool is None:
        raise RuntimeError("El pool de base de datos no está abierto (revisa DATABASE_URL).")
    return _pool


@asynccontextmanager
async def transaction() -> AsyncIterator[AsyncConnection[DictRow]]:
    """Conexión con transacción: commit al salir, rollback si hay excepción."""
    async with get_pool().connection() as conn, conn.transaction():
        yield conn
