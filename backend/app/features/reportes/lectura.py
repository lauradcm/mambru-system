"""Lectura de la plantilla de ventas históricas (.xlsx o .csv) a filas con su número."""

import csv
import io
import unicodedata
from datetime import date, datetime

from openpyxl import Workbook, load_workbook

from app.core.errors import ImportacionInvalida

MAX_FILAS = 20_000
COLUMNAS = ("fecha", "codigo_producto", "cantidad", "precio_unitario", "cliente")
OBLIGATORIAS = COLUMNAS[:4]
# Encabezados que la gente escribe a mano y equivalen a los de la plantilla.
_ALIAS = {
    "codigo": "codigo_producto",
    "codigo_de_producto": "codigo_producto",
    "producto": "codigo_producto",
    "precio": "precio_unitario",
}

Valor = str | int | float | date | datetime | None
Fila = tuple[int, dict[str, Valor]]


def _rechazar(motivo: str) -> ImportacionInvalida:
    return ImportacionInvalida(
        "El archivo no se puede leer.", {"filas_invalidas": [{"fila": 1, "motivo": motivo}]}
    )


def _clave(encabezado: object) -> str:
    texto = unicodedata.normalize("NFKD", str(encabezado or "")).encode("ascii", "ignore")
    clave = "_".join(texto.decode().lower().split())
    return _ALIAS.get(clave, clave)


def _filas_xlsx(contenido: bytes) -> list[list[Valor]]:
    try:
        libro = load_workbook(io.BytesIO(contenido), read_only=True, data_only=True)
    except Exception as exc:
        raise _rechazar("No es un archivo de Excel válido (.xlsx).") from exc
    hoja = libro.worksheets[0]
    return [list(f) for f in hoja.iter_rows(values_only=True)]  # type: ignore[arg-type]


def _filas_csv(contenido: bytes) -> list[list[Valor]]:
    try:
        texto = contenido.decode("utf-8-sig")
    except UnicodeDecodeError:
        texto = contenido.decode("latin-1")
    # Excel en español guarda los CSV con punto y coma.
    primera = texto.split("\n", 1)[0]
    separador = ";" if primera.count(";") > primera.count(",") else ","
    return [list(f) for f in csv.reader(io.StringIO(texto), delimiter=separador)]


def leer(nombre: str, contenido: bytes) -> list[Fila]:
    """Filas con datos y su número en el archivo (el encabezado es la fila 1)."""
    extension = nombre.lower().rsplit(".", 1)[-1]
    if extension == "xlsx":
        crudas = _filas_xlsx(contenido)
    elif extension == "csv":
        crudas = _filas_csv(contenido)
    else:
        raise _rechazar("El archivo debe ser .xlsx o .csv.")
    if not crudas:
        raise _rechazar("El archivo está vacío.")
    encabezado = [_clave(c) for c in crudas[0]]
    faltan = [c for c in OBLIGATORIAS if c not in encabezado]
    if faltan:
        raise _rechazar(f"Faltan las columnas: {', '.join(faltan)}.")
    filas: list[Fila] = []
    for numero, valores in enumerate(crudas[1:], start=2):
        if all(v is None or str(v).strip() == "" for v in valores):
            continue
        filas.append((numero, dict(zip(encabezado, valores, strict=False))))
    if not filas:
        raise _rechazar("El archivo no tiene ventas.")
    if len(filas) > MAX_FILAS:
        raise _rechazar(f"El archivo tiene más de {MAX_FILAS:,} filas; divídelo en partes.")
    return filas


def plantilla(ejemplos: list[tuple[str, float]]) -> bytes:
    """Plantilla descargable con los encabezados y dos filas de ejemplo (código, precio)."""
    libro = Workbook()
    hoja = libro.active
    assert hoja is not None
    hoja.title = "Ventas"
    hoja.append(list(COLUMNAS))
    for i, (codigo, precio) in enumerate(ejemplos[:2]):
        hoja.append([date(2026, 1, 15 + i), codigo, 10 * (i + 1), precio, ""])
    for celda, ancho in zip("ABCDE", (14, 20, 12, 16, 28), strict=True):
        hoja.column_dimensions[celda].width = ancho
    for fila in hoja.iter_rows(min_row=2, max_col=1):
        fila[0].number_format = "yyyy-mm-dd"
    salida = io.BytesIO()
    libro.save(salida)
    return salida.getvalue()
