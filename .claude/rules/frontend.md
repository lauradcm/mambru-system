---
paths:
  - "frontend/**"
---
# Frontend
- Flujo obligatorio: componente → hook → service → `shared/lib/{supabase,api}.ts`. Un componente nunca importa `supabase` ni usa `fetch`.
- Estado de servidor solo en TanStack Query; Zustand solo para sesión y UI. Un store por dominio, con selectores (`useAuthStore(s => s.perfil)`).
- Una feature importa de otra solo por su `index.ts`.
- Componentes de una sola responsabilidad, props tipadas, sin `any`. Más de ~150 líneas → partir.
- Estilos solo con utilidades de tokens; sin hex, sin `style={{}}` salvo valores calculados.
- Textos de UI en español del Perú; moneda con `formatSoles`.
- Antes de terminar: `npm --prefix frontend run check`.
