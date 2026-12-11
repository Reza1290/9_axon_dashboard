#!/usr/bin/env bash
set -euo pipefail

COMPOSE_PROJECT="${COMPOSE_PROJECT_NAME:-axon-prod}"
MYSQL_CONTAINER="${COMPOSE_PROJECT}-mysql"
BACKUP_FILE="${1:?Usage: restore-test.sh <path-to-backup.sql.gz>}"
CHECKSUM_FILE="${BACKUP_FILE}.sha256"
DB_ROOT_PASSWORD="${DB_ROOT_PASSWORD:?DB_ROOT_PASSWORD environment variable is required}"
VERIFY_DB="axon_restore_verify"

if [ ! -f "${BACKUP_FILE}" ]; then
  echo "Backup file not found: ${BACKUP_FILE}" >&2
  exit 1
fi

if [ -f "${CHECKSUM_FILE}" ]; then
  echo "Verifying SHA-256 checksum..."
  sha256sum -c "${CHECKSUM_FILE}"
fi

echo "Provisioning isolated verification database ${VERIFY_DB}..."
docker exec -e MYSQL_PWD="${DB_ROOT_PASSWORD}" "${MYSQL_CONTAINER}" \
  mysql -uroot -e "DROP DATABASE IF EXISTS ${VERIFY_DB}; CREATE DATABASE ${VERIFY_DB};"

echo "Restoring dump into ${VERIFY_DB}..."
gunzip -c "${BACKUP_FILE}" \
  | sed -e "s/\`axon_dashboard_db\`/\`${VERIFY_DB}\`/g" -e "s/CREATE DATABASE /CREATE DATABASE IF NOT EXISTS /g" \
  | grep -v "^USE \`classicmodels\`;" \
  | docker exec -i -e MYSQL_PWD="${DB_ROOT_PASSWORD}" "${MYSQL_CONTAINER}" mysql -uroot "${VERIFY_DB}"

USER_COUNT="$(docker exec -e MYSQL_PWD="${DB_ROOT_PASSWORD}" "${MYSQL_CONTAINER}" \
  mysql -uroot -N -s -e "SELECT COUNT(*) FROM ${VERIFY_DB}.users;")"

echo "Verified restored users count: ${USER_COUNT}"
if [ "${USER_COUNT}" -lt 1 ]; then
  echo "Restore verification failed: users table is empty" >&2
  exit 1
fi

echo "Cleaning up verification database ${VERIFY_DB}..."
docker exec -e MYSQL_PWD="${DB_ROOT_PASSWORD}" "${MYSQL_CONTAINER}" \
  mysql -uroot -e "DROP DATABASE IF EXISTS ${VERIFY_DB};"

echo "Restore verification PASSED."
