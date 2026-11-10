// Factoría única de claves de TanStack Query: cada feature agrega su rama aquí.
export const qk = {
  clientes: {
    all: ['clientes'] as const,
    lista: () => [...qk.clientes.all, 'lista'] as const,
    historial: (id: string, esAdmin: boolean) =>
      [...qk.clientes.all, 'historial', id, esAdmin] as const,
  },
  comandas: {
    all: ['comandas'] as const,
    tablero: () => [...qk.comandas.all, 'tablero'] as const,
  },
  compras: {
    all: ['compras'] as const,
    proveedores: () => [...qk.compras.all, 'proveedores'] as const,
    cotizaciones: () => [...qk.compras.all, 'cotizaciones'] as const,
    lista: (filtros?: object) =>
      filtros
        ? ([...qk.compras.all, 'lista', filtros] as const)
        : ([...qk.compras.all, 'lista'] as const),
    detalle: (id: string) => [...qk.compras.all, 'detalle', id] as const,
    evidencia: (path: string) => [...qk.compras.all, 'evidencia', path] as const,
    pendientes: () => [...qk.compras.all, 'pendientes'] as const,
  },
  dashboard: {
    all: ['dashboard'] as const,
    resumen: () => [...qk.dashboard.all, 'resumen'] as const,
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
  pedidos: {
    all: ['pedidos'] as const,
    lista: () => [...qk.pedidos.all, 'lista'] as const,
    detalle: (id: string) => [...qk.pedidos.all, 'detalle', id] as const,
    comprobante: (pedido: string, pago: string) =>
      [...qk.pedidos.all, 'comprobante', pedido, pago] as const,
  },
  produccion: {
    all: ['produccion'] as const,
    lotes: (filtros?: object) =>
      filtros
        ? ([...qk.produccion.all, 'lotes', filtros] as const)
        : ([...qk.produccion.all, 'lotes'] as const),
    lote: (id: string) => [...qk.produccion.all, 'lote', id] as const,
    resumen: () => [...qk.produccion.all, 'resumen'] as const,
    avance: (periodo: string) => [...qk.produccion.all, 'avance', periodo] as const,
    metas: () => [...qk.produccion.all, 'metas'] as const,
  },
  reportes: {
    all: ['reportes'] as const,
    reporte: (tipo: string, filtros: object) => [...qk.reportes.all, tipo, filtros] as const,
    demanda: (productoId: string) => [...qk.reportes.all, 'demanda', productoId] as const,
  },
  usuarios: {
    all: ['usuarios'] as const,
    lista: () => [...qk.usuarios.all, 'lista'] as const,
  },
}
