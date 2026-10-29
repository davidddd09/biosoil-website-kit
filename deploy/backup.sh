#!/usr/bin/env bash
# Backup harian: database (pg_dump) + folder upload (foto Media & lampiran PDF legal).
# Menyimpan ke ./backups dan menghapus backup yang lebih tua dari 14 hari.
#
# Manual:  ./deploy/backup.sh
# Cron (setiap hari 02:00):
#   0 2 * * * cd /opt/biosoil && ./deploy/backup.sh >> backups/backup.log 2>&1
set -euo pipefail

cd "$(dirname "$0")/.."
BACKUP_DIR="${BACKUP_DIR:-./backups}"
KEEP_DAYS="${BACKUP_KEEP_DAYS:-14}"
STAMP="$(date +%Y%m%d-%H%M%S)"
COMPOSE=(docker compose -f docker-compose.prod.yml)

mkdir -p "$BACKUP_DIR"
echo "[$(date '+%F %T')] Backup $STAMP dimulai"

"${COMPOSE[@]}" exec -T db pg_dump -U biosoil -d biosoil --format=custom > "$BACKUP_DIR/db-$STAMP.dump.part"
mv "$BACKUP_DIR/db-$STAMP.dump.part" "$BACKUP_DIR/db-$STAMP.dump"

"${COMPOSE[@]}" exec -T app tar czf - -C /app media legal-files > "$BACKUP_DIR/files-$STAMP.tar.gz.part"
mv "$BACKUP_DIR/files-$STAMP.tar.gz.part" "$BACKUP_DIR/files-$STAMP.tar.gz"

find "$BACKUP_DIR" -maxdepth 1 \( -name 'db-*.dump' -o -name 'files-*.tar.gz' \) -mtime +"$KEEP_DAYS" -print -delete
find "$BACKUP_DIR" -maxdepth 1 -name '*.part' -mmin +60 -delete

echo "[$(date '+%F %T')] Selesai: db-$STAMP.dump ($(du -h "$BACKUP_DIR/db-$STAMP.dump" | cut -f1)), files-$STAMP.tar.gz ($(du -h "$BACKUP_DIR/files-$STAMP.tar.gz" | cut -f1))"
