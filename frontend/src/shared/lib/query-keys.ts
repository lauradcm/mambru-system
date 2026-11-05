// Factoría única de claves de TanStack Query: cada feature agrega su rama aquí.
export const qk = {
  sistema: {
    all: ['sistema'] as const,
    health: () => [...qk.sistema.all, 'health'] as const,
    versionDb: () => [...qk.sistema.all, 'version-db'] as const,
  },
}
