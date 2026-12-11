#!/usr/bin/env bash
set -euo pipefail

CERT_DIR="${1:-infra/nginx/certs}"
COMMON_NAME="${2:-localhost}"

mkdir -p "${CERT_DIR}"
chmod 700 "${CERT_DIR}"

openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout "${CERT_DIR}/axon.key" \
  -out "${CERT_DIR}/axon.crt" \
  -subj "/CN=${COMMON_NAME}/O=Axon DevSecOps Lab" \
  -addext "subjectAltName=DNS:${COMMON_NAME},DNS:localhost,IP:127.0.0.1"

chmod 644 "${CERT_DIR}/axon.crt" "${CERT_DIR}/axon.key"
echo "Generated TLS certificate in ${CERT_DIR} for ${COMMON_NAME}"
