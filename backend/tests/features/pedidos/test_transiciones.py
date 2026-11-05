"""BR-024: el validador único acepta solo las transiciones de la tabla."""

import pytest

from app.core.errors import TransicionInvalida
from app.features.pedidos.schemas import EstadoComanda as C
from app.features.pedidos.schemas import EstadoPedido as P
from app.features.pedidos.service import (
    TRANSICIONES_COMANDA,
    TRANSICIONES_PEDIDO,
    validar_comanda,
    validar_pedido,
)

VALIDAS_PEDIDO = [(o, d) for o, ds in TRANSICIONES_PEDIDO.items() for d in ds]
VALIDAS_COMANDA = [(o, d) for o, ds in TRANSICIONES_COMANDA.items() for d in ds]


def test_br024_tabla_de_pedido_como_en_la_documentacion() -> None:
    assert set(VALIDAS_PEDIDO) == {
        (None, P.BORRADOR),
        (P.BORRADOR, P.CONFIRMADO),
        (P.CONFIRMADO, P.ENTREGADO),
        (P.BORRADOR, P.CANCELADO),
        (P.CONFIRMADO, P.CANCELADO),
    }


@pytest.mark.parametrize(("origen", "destino"), VALIDAS_PEDIDO)
def test_br024_transicion_valida_de_pedido(origen: P | None, destino: P) -> None:
    validar_pedido(origen, destino)


@pytest.mark.parametrize(
    ("origen", "destino"),
    [
        (P.ENTREGADO, P.CANCELADO),
        (P.BORRADOR, P.ENTREGADO),
        (P.CANCELADO, P.CONFIRMADO),
        (None, P.CONFIRMADO),
    ],
)
def test_br024_transicion_invalida_de_pedido(origen: P | None, destino: P) -> None:
    with pytest.raises(TransicionInvalida):
        validar_pedido(origen, destino)


@pytest.mark.parametrize(("origen", "destino"), VALIDAS_COMANDA)
def test_br024_transicion_valida_de_comanda(origen: C | None, destino: C) -> None:
    validar_comanda(origen, destino)


@pytest.mark.parametrize(
    ("origen", "destino"),
    [
        (C.PENDIENTE, C.LISTA),
        (C.REQUIERE_PRODUCCION, C.LISTA),
        (C.LISTA, C.EN_ALISTAMIENTO),
        (C.ENTREGADA, C.CANCELADA),
        (C.CANCELADA, C.PENDIENTE),
        (None, C.LISTA),
    ],
)
def test_br024_transicion_invalida_de_comanda(origen: C | None, destino: C) -> None:
    with pytest.raises(TransicionInvalida):
        validar_comanda(origen, destino)
