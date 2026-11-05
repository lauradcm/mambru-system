// Factoría única de claves de TanStack Query: cada feature agrega su rama aquí.
export const qk = {
  dashboard: {
    all: ['dashboard'] as const,
    indicadores: () => [...qk.dashboard.all, 'indicadores'] as const,
  },
  usuarios: {
    all: ['usuarios'] as const,
    lista: () => [...qk.usuarios.all, 'lista'] as const,
  },
}
