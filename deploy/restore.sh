#!/usr/bin/env bash
# Memulihkan database + folder upload dari backup (MENIMPA data yang sekarang).
#
#   ./deploy/restore.sh                    # tampilkan daftar backup
#   ./deploy/restore.sh 20261029-020000    # pulihkan backup dengan stempel waktu itu
set -euo pipefail

cd "$(dirname "$0")/.."
BACKUP_DIR="${BACKUP_DIR:-./backups}"
COMPOSE=(docker compose -f docker-compose.prod.yml)
STAMP="${1:-}"

if [[ -z "$STAMP" ]]; then
  echo "Backup yang tersedia (pakai: ./deploy/restore.sh <stempel>):"
  ls -1 "$BACKUP_DIR" 2>/dev/null | sed -n 's/^db-\(.*\)\.dump$/  \1/p' | sort -r
  exit 0
fi

DB_FILE="$BACKUP_DIR/db-$STAMP.dump"
FILES_FILE="$BACKUP_DIR/files-$STAMP.tar.gz"
[[ -f "$DB_FILE" ]] || { echo "Tidak ada $DB_FILE"; exit 1; }
[[ -f "$FILES_FILE" ]] || { echo "Tidak ada $FILES_FILE"; exit 1; }

echo "PERINGATAN: database & semua upload sekarang akan DIGANTI dengan backup $STAMP."
read -r -p "Ketik YA untuk melanjutkan: " answer
[[ "$answer" == "YA" ]] || { echo "Dibatalkan."; exit 1; }

echo "Menghentikan website…"
"${COMPOSE[@]}" stop app

echo "Memulihkan database…"
"${COMPOSE[@]}" exec -T db pg_restore -U biosoil -d biosoil --clean --if-exists --no-owner < "$DB_FILE"

echo "Memulihkan foto & lampiran…"
"${COMPOSE[@]}" run --rm --no-deps -T --entrypoint sh app \
  -c 'rm -rf /app/media/* /app/legal-files/* && tar xzf - -C /app' < "$FILES_FILE"

echo "Menyalakan website (container dibuat ulang agar cache lama ikut terhapus)…"
"${COMPOSE[@]}" up -d --force-recreate --no-deps app
echo "Selesai. Backup $STAMP sudah dipulihkan."
