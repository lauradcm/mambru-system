import { env } from '@/shared/config/env'
import { supabase } from '@/shared/lib/supabase'
import type { CodigoError, ErrorApiBody } from '@/shared/types/api'

export class ApiError extends Error {
  readonly codigo: CodigoError
  readonly status: number
  readonly detalle?: unknown

  constructor(codigo: CodigoError, mensaje: string, status: number, detalle?: unknown) {
    super(mensaje)
    this.name = 'ApiError'
    this.codigo = codigo
    this.status = status
    this.detalle = detalle
  }
}

type Metodo = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

async function cabeceras(conCuerpo: boolean): Promise<Headers> {
  const headers = new Headers({ Accept: 'application/json' })
  if (conCuerpo) headers.set('Content-Type', 'application/json')
  const sesion = supabase ? (await supabase.auth.getSession()).data.session : null
  if (sesion) headers.set('Authorization', `Bearer ${sesion.access_token}`)
  return headers
}

function esErrorApi(body: unknown): body is ErrorApiBody {
  return typeof body === 'object' && body !== null && 'error' in body
}

async function enviar(metodo: Metodo, ruta: string, cuerpo?: unknown): Promise<Response> {
  // FormData lleva su propio Content-Type con el boundary; no se serializa a JSON.
  const esArchivo = cuerpo instanceof FormData
  try {
    return await fetch(`${env.VITE_API_URL}${ruta}`, {
      method: metodo,
      headers: await cabeceras(cuerpo !== undefined && !esArchivo),
      body: cuerpo === undefined ? undefined : esArchivo ? cuerpo : JSON.stringify(cuerpo),
    })
  } catch {
    throw new ApiError('SIN_CONEXION', 'No se pudo conectar con el servidor.', 0)
  }
}

async function lanzarError(res: Response): Promise<never> {
  const body: unknown = await res.json().catch(() => null)
  if (esErrorApi(body)) {
    const { codigo, mensaje, detalle } = body.error
    throw new ApiError(codigo, mensaje, res.status, detalle)
  }
  throw new ApiError('ERROR_INTERNO', 'Ocurrió un error inesperado.', res.status)
}

async function request<T>(metodo: Metodo, ruta: string, cuerpo?: unknown): Promise<T> {
  const res = await enviar(metodo, ruta, cuerpo)
  if (!res.ok) return lanzarError(res)
  return (res.status === 204 ? null : await res.json().catch(() => null)) as T
}

export interface Archivo {
  blob: Blob
  nombre: string
}

const NOMBRE = /filename="?([^";]+)"?/

/** GET de un archivo (Excel, PDF) con su nombre del `Content-Disposition`. */
async function descargar(ruta: string, nombrePorDefecto: string): Promise<Archivo> {
  const res = await enviar('GET', ruta)
  if (!res.ok) return lanzarError(res)
  const nombre = NOMBRE.exec(res.headers.get('Content-Disposition') ?? '')?.[1]
  return { blob: await res.blob(), nombre: nombre ?? nombrePorDefecto }
}

export const api = {
  get: <T>(ruta: string) => request<T>('GET', ruta),
  post: <T>(ruta: string, cuerpo?: unknown) => request<T>('POST', ruta, cuerpo ?? {}),
  put: <T>(ruta: string, cuerpo: unknown) => request<T>('PUT', ruta, cuerpo),
  patch: <T>(ruta: string, cuerpo: unknown) => request<T>('PATCH', ruta, cuerpo),
  delete: <T>(ruta: string) => request<T>('DELETE', ruta),
  /** POST multipart: el backend recibe el archivo en el campo `campo`. */
  subir: <T>(ruta: string, archivo: File, campo = 'archivo') => {
    const datos = new FormData()
    datos.append(campo, archivo)
    return request<T>('POST', ruta, datos)
  },
  descargar,
}
