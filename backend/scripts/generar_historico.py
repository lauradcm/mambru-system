"""Genera un año de ventas de ejemplo en el formato de la plantilla (fase 7).

Sirve para probar la importación (BR-030) y medir el dashboard con un año de datos
(criterio 5). Es determinista: la misma semilla da el mismo archivo.

Uso (desde backend/):
    uv run python -m scripts.generar_historico --hasta 2026-10-31 --salida /tmp/historico.xlsx
    uv run python -m scripts.generar_historico --invalida   # agrega una fila con error
"""

import argparse
import random
from datetime import date, timedelta

from openpyxl import Workbook

from app.features.reportes.lectura import COLUMNAS

# Códigos y precios del seed; la estacionalidad imita más venta en diciembre y marzo.
PRODUCTOS = {"PRD-001": 1.20, "PRD-002": 1.80, "PRD-003": 3.50, "PRD-004": 0.60, "PRD-005": 4.50}
CLIENTES = ["", "", "", "987111222", "955333444", "Florería Las Rosas"]
TEMPORADA = {12: 1.8, 3: 1.4, 4: 1.2, 7: 1.1}


def filas(hasta: date, semilla: int) -> list[list[object]]:
    azar = random.Random(semilla)
    resultado: list[list[object]] = []
    dia = hasta - timedelta(days=364)
    while dia <= hasta:
        if dia.weekday() != 6:  # los domingos no se vende
            factor = TEMPORADA.get(dia.month, 1.0)
            for codigo, precio in PRODUCTOS.items():
                if azar.random() < 0.55:
                    cantidad = max(1, round(azar.gauss(25, 10) * factor))
                    resultado.append([dia, codigo, cantidad, precio, azar.choice(CLIENTES)])
        dia += timedelta(days=1)
    return resultado


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawTextHelpFormatter)
    p.add_argument("--hasta", type=date.fromisoformat, default=date.today() - timedelta(days=1))
    p.add_argument("--salida", default="historico-ejemplo.xlsx")
    p.add_argument("--semilla", type=int, default=2026)
    p.add_argument("--invalida", action="store_true", help="agrega una fila con un error")
    args = p.parse_args()

    libro = Workbook()
    hoja = libro.active
    assert hoja is not None
    hoja.append(list(COLUMNAS))
    datos = filas(args.hasta, args.semilla)
    if args.invalida:
        datos.insert(10, [args.hasta, "NO-EXISTE", 5, 1.0, ""])
    for fila in datos:
        hoja.append(fila)
    libro.save(args.salida)
    print(f"{len(datos)} filas en {args.salida}")


if __name__ == "__main__":
    main()
