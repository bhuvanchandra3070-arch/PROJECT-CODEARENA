#!/usr/bin/env bash
set -euo pipefail

OUT_DIR="${1:-backups}"
CONTAINER="${POSTGRES_CONTAINER:-codearena-postgres}"
DB_USER="${POSTGRES_USER:-codearena}"
DB_NAME="${POSTGRES_DB:-codearena}"

mkdir -p "$OUT_DIR"
STAMP="$(date -u +%Y%m%d_%H%M%S)"
OUT_FILE="${OUT_DIR}/codearena_${STAMP}.dump"

docker exec -i "$CONTAINER" pg_dump -U "$DB_USER" -d "$DB_NAME" -Fc > "$OUT_FILE"
echo "Backup written to: $OUT_FILE"
