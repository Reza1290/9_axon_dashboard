#!/usr/bin/env bash
set -euo pipefail

COMPOSE_PROJECT="${COMPOSE_PROJECT_NAME:-axon-prod}"
MYSQL_CONTAINER="${COMPOSE_PROJECT}-mysql"
BACKUP_DIR="${BACKUP_DIR:-/opt/axon/backups}"
DB_USER="${DB_USER:-axon_user}"
DB_PASSWORD="${DB_PASSWORD:?DB_PASSWORD environment variable is required}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
BACKUP_FILE="${BACKUP_DIR}/axon_backup_${TIMESTAMP}.sql.gz"
CHECKSUM_FILE="${BACKUP_FILE}.sha256"

mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

echo "Creating compressed logical backup from container ${MYSQL_CONTAINER}..."
docker exec -e MYSQL_PWD="${DB_PASSWORD}" "${MYSQL_CONTAINER}" \
  mysqldump -u"${DB_USER}" --single-transaction --routines --triggers --databases axon_dashboard_db classicmodels \
  | gzip -9 > "${BACKUP_FILE}"

chmod 600 "${BACKUP_FILE}"
sha256sum "${BACKUP_FILE}" > "${CHECKSUM_FILE}"

echo "Backup created: ${BACKUP_FILE}"
cat "${CHECKSUM_FILE}"
