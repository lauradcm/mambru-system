from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core import db
from app.core.config import get_settings
from app.core.errors import register_error_handlers
from app.features.compras.router import router as compras_router
from app.features.dashboard.router import router as dashboard_router
from app.features.inventario.router import productos_router
from app.features.inventario.router import router as inventario_router
from app.features.pedidos.router import router as pedidos_router
from app.features.produccion.router import router as produccion_router
from app.features.reportes.router import router as reportes_router
from app.features.usuarios.router import router as usuarios_router
from app.features.whatsapp.router import router as whatsapp_router


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    await db.open_pool(get_settings().database_url)
    yield
    await db.close_pool()


api = APIRouter(prefix="/api/v1")


@api.get("/health", tags=["sistema"])
async def health() -> dict[str, bool]:
    return {"ok": True}


api.include_router(usuarios_router)
api.include_router(inventario_router)
api.include_router(productos_router)
api.include_router(compras_router)
api.include_router(produccion_router)
api.include_router(pedidos_router)
api.include_router(whatsapp_router)
api.include_router(reportes_router)
api.include_router(dashboard_router)


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title="ERP MIKLAM · API", version="0.1.0", lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    register_error_handlers(app)
    app.include_router(api)
    return app


app = create_app()
