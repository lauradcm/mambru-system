from datetime import date
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, File, Query, UploadFile
from fastapi.responses import Response

from app.core.deps import require_role
from app.features.reportes import demanda, exportar, importar, service
from app.features.reportes.schemas import (
    DemandaOut,
    FormatoExportacion,
    ImportacionOut,
    ReporteOut,
)
from app.features.usuarios.schemas import PerfilOut, Rol

# BR-004: reportes, demanda e importación son solo del Administrador.
router = APIRouter(tags=["reportes"])
Administrador = Annotated[PerfilOut, Depends(require_role(Rol.ADMINISTRADOR))]
XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
TIPOS_MIME = {FormatoExportacion.XLSX: XLSX, FormatoExportacion.PDF: "application/pdf"}


def _adjunto(contenido: bytes, tipo: str, nombre: str) -> Response:
    return Response(
        contenido,
        media_type=tipo,
        headers={"Content-Disposition": f'attachment; filename="{nombre}"'},
    )


@router.post("/ventas/importar")
async def importar_ventas(
    _: Administrador, archivo: Annotated[UploadFile, File()]
) -> ImportacionOut:
    return await importar.importar(archivo.filename or "", await archivo.read())


@router.get("/ventas/importar/plantilla", response_class=Response)
async def plantilla_ventas(_: Administrador) -> Response:
    return _adjunto(await importar.plantilla(), XLSX, "plantilla-ventas-historicas.xlsx")


@router.get("/reportes/{tipo}")
async def reporte(
    tipo: str,
    _: Administrador,
    desde: date | None = None,
    hasta: date | None = None,
    comparar_desde: date | None = None,
    comparar_hasta: date | None = None,
) -> ReporteOut:
    return await service.reporte(
        service.tipo_de(tipo), desde, hasta, comparar_desde, comparar_hasta
    )


@router.get("/reportes/{tipo}/exportar", response_class=Response)
async def exportar_reporte(
    tipo: str,
    _: Administrador,
    formato: FormatoExportacion = FormatoExportacion.XLSX,
    desde: date | None = None,
    hasta: date | None = None,
    comparar_desde: date | None = None,
    comparar_hasta: date | None = None,
) -> Response:
    r = await service.reporte(service.tipo_de(tipo), desde, hasta, comparar_desde, comparar_hasta)
    contenido = exportar.a_xlsx(r) if formato is FormatoExportacion.XLSX else exportar.a_pdf(r)
    return _adjunto(contenido, TIPOS_MIME[formato], exportar.nombre_archivo(r, formato.value))


@router.get("/demanda/{producto_id}")
async def demanda_producto(
    producto_id: UUID, _: Administrador, meses: Annotated[int, Query(ge=3, le=36)] = 12
) -> DemandaOut:
    return await demanda.demanda(producto_id, meses)
