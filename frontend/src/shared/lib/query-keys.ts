// Factoría única de claves de TanStack Query: cada feature agrega su rama aquí.
export const qk = {
  usuarios: {
    all: ['usuarios'] as const,
    lista: () => [...qk.usuarios.all, 'lista'] as const,
  },
}
