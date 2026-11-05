// Factoría única de claves de TanStack Query: cada feature agrega su rama aquí.
export const qk = {
  dashboard: {
    all: ['dashboard'] as const,
    indicadores: () => [...qk.dashboard.all, 'indicadores'] as const,
  },
  inventario: {
    all: ['inventario'] as const,
    materiales: () => [...qk.inventario.all, 'materiales'] as const,
    productos: () => [...qk.inventario.all, 'productos'] as const,
    producto: (id: string) => [...qk.inventario.productos(), id] as const,
    receta: (productoId: string) => [...qk.inventario.all, 'receta', productoId] as const,
    movimientos: (filtros?: object) =>
      filtros
        ? ([...qk.inventario.all, 'movimientos', filtros] as const)
        : ([...qk.inventario.all, 'movimientos'] as const),
    alertas: () => [...qk.inventario.all, 'alertas'] as const,
  },
  usuarios: {
    all: ['usuarios'] as const,
    lista: () => [...qk.usuarios.all, 'lista'] as const,
  },
}
