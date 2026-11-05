"""Cambios de estado manuales de la comanda (CUS-25), con historial (BR-024)."""

from uuid import UUID

from app.core import db
from app.core.errors import NoEncontrado, ReglaNegocio, TransicionInvalida
from app.features.pedidos import repository
from app.features.pedidos.reservas import completar_reservas
from app.features.pedidos.schemas import ComandaOut, EstadoComanda
from app.features.pedidos.service import validar_comanda
from app.features.usuarios.schemas import PerfilOut

C = EstadoComanda
# ENTREGADA y CANCELADA solo llegan con la entrega y la cancelación del pedido.
_MANUALES = {C.EN_ALISTAMIENTO, C.LISTA}


async def cambiar_estado(
    usuario: PerfilOut, comanda_id: UUID, destino: EstadoComanda
) -> ComandaOut:
    """Empezar alistamiento o marcar como lista. Desde REQUIERE_PRODUCCION solo si, al reintentar
    la reserva con el stock de hoy, el pedido queda completo."""
    async with db.transaction() as conn:
        comanda = await repository.obtener_comanda(conn, comanda_id=comanda_id)
        if comanda is None:
            raise NoEncontrado("La comanda no existe.")
        origen = C(comanda["estado"])
        if destino not in _MANUALES:
            accion = "la entrega" if destino is C.ENTREGADA else "la cancelación del pedido"
            raise TransicionInvalida(f"La comanda pasa a {destino} solo con {accion}.")
        validar_comanda(origen, destino)
        if origen is C.REQUIERE_PRODUCCION:
            await repository.obtener_pedido(conn, comanda["pedido_id"], bloquear=True)
            faltantes = await completar_reservas(conn, comanda["pedido_id"])
            if faltantes:
                detalle = ", ".join(f"{f.nombre} ({f.cantidad.normalize():f})" for f in faltantes)
                raise ReglaNegocio(
                    f"Aún falta stock para alistar: {detalle}.",
                    {"faltantes": [f.model_dump() for f in faltantes]},
                )
        fila = await repository.cambiar_estado_comanda(conn, comanda_id, destino, usuario.id)
        return ComandaOut.model_validate(fila)
