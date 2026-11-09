"""Validación de cada fila del histórico de ventas (BR-030). Sin base de datos."""

import re
from dataclasses import dataclass
from datetime import date, datetime
from decimal import Decimal, InvalidOperation
from uuid import UUID

from app.features.reportes.lectura import Fila, Valor

_FORMATOS_FECHA = ("%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y")


@dataclass(frozen=True)
class Catalogo:
    productos: dict[str, UUID]  # código en mayúsculas → id
    clientes_por_telefono: dict[str, UUID]  # +51XXXXXXXXX → id
    clientes_por_nombre: dict[str, UUID]  # nombre en minúsculas → id (solo nombres únicos)


@dataclass(frozen=True)
class Venta:
    fecha: date
    producto_id: UUID
    cantidad: Decimal
    precio_unitario: Decimal
    cliente_id: UUID | None


def _fecha(valor: Valor) -> date:
    if isinstance(valor, datetime):
        return valor.date()
    if isinstance(valor, date):
        return valor
    texto = str(valor or "").strip()
    for formato in _FORMATOS_FECHA:
        try:
            return datetime.strptime(texto, formato).date()
        except ValueError:
            continue
    raise ValueError(f"la fecha «{texto}» no es válida (usa aaaa-mm-dd o dd/mm/aaaa)")


def _numero(valor: Valor, campo: str) -> Decimal:
    texto = str(valor if valor is not None else "").strip().replace(" ", "")
    # 1.234,50 (Excel en español) y 1,234.50 se leen igual.
    if "," in texto and "." in texto:
        texto = (
            texto.replace(".", "").replace(",", ".")
            if texto.rfind(",") > texto.rfind(".")
            else texto.replace(",", "")
        )
    elif "," in texto:
        texto = texto.replace(",", ".")
    try:
        numero = Decimal(texto)
    except InvalidOperation:
        raise ValueError(f"{campo} «{valor}» no es un número") from None
    if not numero.is_finite():
        raise ValueError(f"{campo} «{valor}» no es un número")
    return numero


def _telefono(texto: str) -> str | None:
    digitos = re.sub(r"\D", "", texto)
    if len(digitos) == 11 and digitos.startswith("51"):
        digitos = digitos[2:]
    return f"+51{digitos}" if len(digitos) == 9 and digitos.startswith("9") else None


def _cliente(valor: Valor, catalogo: Catalogo) -> UUID | None:
    texto = str(valor or "").strip()
    if not texto:
        return None
    telefono = _telefono(texto)
    if telefono and telefono in catalogo.clientes_por_telefono:
        return catalogo.clientes_por_telefono[telefono]
    if texto.lower() in catalogo.clientes_por_nombre:
        return catalogo.clientes_por_nombre[texto.lower()]
    raise ValueError(f"el cliente «{texto}» no está registrado (usa su celular o nombre exacto)")


def validar_fila(datos: dict[str, Valor], catalogo: Catalogo, hoy: date) -> Venta:
    """Una venta válida o ValueError con el motivo, en palabras de quien llena el archivo."""
    fecha = _fecha(datos.get("fecha"))
    if fecha > hoy:
        raise ValueError(f"la fecha {fecha:%d/%m/%Y} es futura")
    codigo = str(datos.get("codigo_producto") or "").strip().upper()
    if not codigo:
        raise ValueError("falta el código de producto")
    if codigo not in catalogo.productos:
        raise ValueError(f"el producto «{codigo}» no existe")
    cantidad = _numero(datos.get("cantidad"), "la cantidad")
    if cantidad <= 0:
        raise ValueError("la cantidad debe ser mayor a 0")
    precio = _numero(datos.get("precio_unitario"), "el precio")
    if precio < 0:
        raise ValueError("el precio no puede ser negativo")
    if precio != precio.quantize(Decimal("0.01")):
        raise ValueError("el precio admite como máximo 2 decimales")
    return Venta(
        fecha,
        catalogo.productos[codigo],
        cantidad,
        precio,
        _cliente(datos.get("cliente"), catalogo),
    )


def validar(
    filas: list[Fila], catalogo: Catalogo, hoy: date
) -> tuple[list[Venta], list[dict[str, object]]]:
    """BR-030: valida todas las filas antes de insertar; devuelve las válidas y las inválidas
    con su número y motivo."""
    validas: list[Venta] = []
    invalidas: list[dict[str, object]] = []
    for numero, datos in filas:
        try:
            validas.append(validar_fila(datos, catalogo, hoy))
        except ValueError as exc:
            motivo = str(exc)
            invalidas.append({"fila": numero, "motivo": motivo[0].upper() + motivo[1:] + "."})
    return validas, invalidas
