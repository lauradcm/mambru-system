#!/usr/bin/env bash
set -euo pipefail

# uv gestiona Python y dependencias del backend
curl -LsSf https://astral.sh/uv/install.sh | sh
export PATH="$HOME/.local/bin:$PATH"

# Claude Code (instalador nativo)
curl -fsSL https://claude.ai/install.sh | bash

# Dependencias, si ya existen los proyectos (después de la fase 0)
[ -f package.json ] && npm install
[ -f frontend/package.json ] && (cd frontend && npm install)
[ -f backend/pyproject.toml ] && (cd backend && uv sync)

echo "Listo. Siguiente paso: abre PROMPTS.md y ejecuta 'claude' en la terminal."
