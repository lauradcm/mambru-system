// Formato de error estándar de la API (docs/04-api-contracts.md).
export type CodigoError =
  | 'REGLA_NEGOCIO'
  | 'TRANSICION_INVALIDA'
  | 'NO_AUTENTICADO'
  | 'SIN_PERMISO'
  | 'NO_ENCONTRADO'
  | 'STOCK_INSUFICIENTE'
  | 'CONFLICTO'
  | 'VALIDACION'
  | 'ERROR_INTERNO'
  | 'SIN_CONEXION'

export interface ErrorApiBody {
  error: { codigo: CodigoError; mensaje: string; detalle?: unknown }
}
