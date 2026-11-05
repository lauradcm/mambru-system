---
paths:
  - "**/tests/**"
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "e2e/**"
---
# Tests
- Cada BR implementada: un test del caso feliz y uno del caso que la viola. Nombra el test con la regla: `test_br022_confirmar_sin_stock_queda_requiere_produccion`.
- Backend contra Supabase local, cada test en una transacción revertida; usuarios de prueba con token real generado en `conftest.py`.
- Concurrencia de stock con `asyncio.gather` de dos operaciones sobre el último stock.
- Frontend: testear hooks y componentes con lógica, no estilos. Mock de services, no de Supabase.
- Un test que falla no se borra ni se salta sin avisar.
