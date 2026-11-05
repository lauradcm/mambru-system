import { useQuery } from '@tanstack/react-query'
import { listarUsuarios } from '@/features/usuarios/services/usuarios.service'
import { qk } from '@/shared/lib/query-keys'

export function useUsuarios() {
  return useQuery({ queryKey: qk.usuarios.lista(), queryFn: listarUsuarios })
}
