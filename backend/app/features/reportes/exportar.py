"""Exportación de un reporte a Excel (openpyxl) y PDF (fpdf2) con la marca (RF-32, CUS-32)."""

import io
from datetime import date
from pathlib import Path

from fpdf import FPDF
from fpdf.fonts import FontFace
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill

from app.features.reportes.schemas import Columna, ReporteOut

LOGO = Path(__file__).resolve().parents[2] / "assets" / "logo-mambru.png"
# Colores de shared/styles/tokens.css: el PDF y el Excel no leen el CSS del frontend.
PRIMARIO = "FBA84C"
PRIMARIO_SUAVE = "F9E6D1"
TEXTO = "1A1A1A"
TENUE = "757575"


def nombre_archivo(r: ReporteOut, extension: str) -> str:
    return f"reporte-{r.tipo.value}-{r.periodo.desde}-a-{r.periodo.hasta}.{extension}"


def _fecha(d: date) -> str:
    return d.strftime("%d/%m/%Y")


def _texto(valor: object, c: Columna) -> str:
    if valor is None:
        return "—"
    if c.formato == "soles" and isinstance(valor, int | float):
        return f"S/ {valor:,.2f}"
    if c.formato == "numero" and isinstance(valor, int | float):
        return f"{valor:,.3f}".rstrip("0").rstrip(".")
    return str(valor)


def _subtitulo(r: ReporteOut) -> str:
    return (
        f"Periodo: {_fecha(r.periodo.desde)} al {_fecha(r.periodo.hasta)} · "
        f"Comparado con: {_fecha(r.comparado_con.desde)} al {_fecha(r.comparado_con.hasta)}"
    )


def _resumen(r: ReporteOut) -> str:
    c = Columna(clave="", titulo="", formato=r.resumen.formato)
    var = (
        "sin base de comparación"
        if r.resumen.variacion is None
        else f"{r.resumen.variacion:+.1f} %"
    )
    return (
        f"{r.resumen.titulo}: {_texto(r.resumen.actual, c)} "
        f"(antes {_texto(r.resumen.anterior, c)}, {var})"
    )


def a_xlsx(r: ReporteOut) -> bytes:
    libro = Workbook()
    hoja = libro.active
    assert hoja is not None
    hoja.title = r.titulo[:31]
    hoja.append([f"Mambrú · Reporte de {r.titulo.lower()}"])
    hoja["A1"].font = Font(bold=True, size=14, color=TEXTO)
    hoja.append([_subtitulo(r)])
    hoja.append([_resumen(r)])
    hoja.append([])
    hoja.append([c.titulo for c in r.columnas])
    for celda in hoja[5]:
        celda.font = Font(bold=True, color=TEXTO)
        celda.fill = PatternFill("solid", fgColor=PRIMARIO_SUAVE)
    for fila in r.filas:
        hoja.append([fila.get(c.clave) for c in r.columnas])
    for i, c in enumerate(r.columnas, start=1):
        letra = hoja.cell(row=5, column=i).column_letter
        hoja.column_dimensions[letra].width = max(12, len(c.titulo) + 4)
        if c.formato in ("soles", "numero"):
            for (celda,) in hoja.iter_rows(min_row=6, min_col=i, max_col=i):
                celda.number_format = '"S/" #,##0.00' if c.formato == "soles" else "#,##0.###"
    hoja.freeze_panes = "A6"
    salida = io.BytesIO()
    libro.save(salida)
    return salida.getvalue()


def _rgb(hexa: str) -> tuple[int, int, int]:
    return int(hexa[0:2], 16), int(hexa[2:4], 16), int(hexa[4:6], 16)


def _latin1(texto: str) -> str:
    # Las fuentes base del PDF son latin-1; un carácter fuera de ellas no debe romper el archivo.
    return texto.encode("latin-1", "replace").decode("latin-1")


def a_pdf(r: ReporteOut) -> bytes:
    horizontal = len(r.columnas) > 6
    pdf = FPDF(orientation="L" if horizontal else "P", format="A4")
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.add_page()
    pdf.image(str(LOGO), x=10, y=8, h=16)
    pdf.set_xy(32, 10)
    pdf.set_font("Helvetica", "B", 16)
    pdf.set_text_color(*_rgb(TEXTO))
    pdf.cell(0, 8, _latin1(f"Reporte de {r.titulo.lower()}"), new_x="LMARGIN", new_y="NEXT")
    pdf.set_x(32)
    pdf.set_font("Helvetica", "", 9)
    pdf.set_text_color(*_rgb(TENUE))
    pdf.cell(0, 6, _latin1(_subtitulo(r)), new_x="LMARGIN", new_y="NEXT")
    pdf.set_draw_color(*_rgb(PRIMARIO))
    pdf.set_line_width(0.8)
    pdf.line(10, 28, pdf.w - 10, 28)
    pdf.set_y(32)
    pdf.set_font("Helvetica", "B", 11)
    pdf.set_text_color(*_rgb(TEXTO))
    pdf.cell(0, 7, _latin1(_resumen(r)), new_x="LMARGIN", new_y="NEXT")
    pdf.ln(2)
    pdf.set_font("Helvetica", "", 8)
    pdf.set_draw_color(*_rgb("E6E1DA"))
    pdf.set_line_width(0.2)
    with pdf.table(
        headings_style=FontFace(
            emphasis="BOLD", color=_rgb(TEXTO), fill_color=_rgb(PRIMARIO_SUAVE)
        ),
        line_height=6,
        # Los nombres y causas son largos; los números caben en columnas angostas.
        col_widths=tuple(3 if c.clave in ("nombre", "causa") else 1.4 for c in r.columnas),
        text_align=tuple(
            "RIGHT" if c.formato in ("soles", "numero") else "LEFT" for c in r.columnas
        ),
    ) as tabla:
        tabla.row([_latin1(c.titulo) for c in r.columnas])
        for fila in r.filas:
            tabla.row([_latin1(_texto(fila.get(c.clave), c)) for c in r.columnas])
    if not r.filas:
        pdf.cell(0, 8, "Sin datos en el periodo.")
    return bytes(pdf.output())
