---
paths:
  - "backend/**"
---
# Backend
- Capas: router (HTTP + `require_role`) → service (reglas BR-xxx + transacción) → repository (SQL). Solo el repository escribe SQL.
- Una feature usa el service público de otra, nunca su repository.
- Errores de negocio con las excepciones de `core/errors.py`; nunca `HTTPException` en un service.
- SQL siempre parametrizado; operaciones de stock con `UPDATE … WHERE … >= … RETURNING` dentro de la transacción.
- `creado_por` siempre desde el usuario del token.
- Tipado completo; `uv run ruff check --fix` y `uv run pytest` antes de terminar.
