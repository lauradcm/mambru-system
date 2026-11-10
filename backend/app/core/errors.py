"""Errores de negocio y su respuesta estándar (docs/04-api-contracts.md)."""

import logging
from typing import Any

from fastapi import FastAPI, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

logger = logging.getLogger(__name__)


class AppError(Exception):
    codigo = "ERROR_INTERNO"
    status_code = 500

    def __init__(self, mensaje: str, detalle: Any = None) -> None:
        super().__init__(mensaje)
        self.mensaje = mensaje
        self.detalle = detalle


class ReglaNegocio(AppError):
    codigo, status_code = "REGLA_NEGOCIO", 400


class TransicionInvalida(AppError):
    codigo, status_code = "TRANSICION_INVALIDA", 400


class NoAutenticado(AppError):
    codigo, status_code = "NO_AUTENTICADO", 401


class SinPermiso(AppError):
    codigo, status_code = "SIN_PERMISO", 403


class NoEncontrado(AppError):
    codigo, status_code = "NO_ENCONTRADO", 404


class StockInsuficiente(AppError):
    codigo, status_code = "STOCK_INSUFICIENTE", 409


class Conflicto(AppError):
    codigo, status_code = "CONFLICTO", 409


class ImportacionInvalida(AppError):
    """BR-030: el archivo se rechaza completo; `detalle.filas_invalidas` dice qué corregir."""

    codigo, status_code = "IMPORTACION_INVALIDA", 422


class NoDisponible(AppError):
    codigo, status_code = "NO_DISPONIBLE", 503


_CODIGOS_HTTP = {
    400: ("REGLA_NEGOCIO", "Solicitud inválida."),
    401: ("NO_AUTENTICADO", "Debes iniciar sesión."),
    403: ("SIN_PERMISO", "No tienes permiso para esta acción."),
    404: ("NO_ENCONTRADO", "El recurso no existe."),
    405: ("NO_ENCONTRADO", "El recurso no existe."),
    409: ("CONFLICTO", "El recurso cambió o ya existe."),
}


def error_response(status: int, codigo: str, mensaje: str, detalle: Any = None) -> JSONResponse:
    cuerpo: dict[str, Any] = {"codigo": codigo, "mensaje": mensaje}
    if detalle is not None:
        cuerpo["detalle"] = jsonable_encoder(detalle)
    return JSONResponse(status_code=status, content={"error": cuerpo})


async def _app_error(_: Request, exc: Exception) -> JSONResponse:
    assert isinstance(exc, AppError)
    return error_response(exc.status_code, exc.codigo, exc.mensaje, exc.detalle)


async def _http_error(_: Request, exc: Exception) -> JSONResponse:
    assert isinstance(exc, StarletteHTTPException)
    codigo, mensaje = _CODIGOS_HTTP.get(exc.status_code, ("ERROR_INTERNO", "Error inesperado."))
    return error_response(exc.status_code, codigo, mensaje)


async def _validation_error(_: Request, exc: Exception) -> JSONResponse:
    assert isinstance(exc, RequestValidationError)
    campos = [{"campo": ".".join(map(str, e["loc"])), "mensaje": e["msg"]} for e in exc.errors()]
    return error_response(422, "VALIDACION", "Hay datos inválidos.", campos)


async def _unexpected_error(_: Request, exc: Exception) -> JSONResponse:
    logger.exception("Error no controlado", exc_info=exc)
    return error_response(500, "ERROR_INTERNO", "Ocurrió un error inesperado.")


def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(AppError, _app_error)
    app.add_exception_handler(StarletteHTTPException, _http_error)
    app.add_exception_handler(RequestValidationError, _validation_error)
    app.add_exception_handler(Exception, _unexpected_error)
