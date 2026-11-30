#!/bin/sh
# Publica la carpeta /www (build de Ionic) en un bucket S3 como web estática.
# Uso: deploy-s3.sh <endpoint>   (p. ej. http://localhost:4566 para LocalStack)
set -eu
ENDPOINT="${1:-http://localhost:4566}"
BUCKET="${BUCKET:-logitrack-web}"
SRC="${SRC:-/www}"
aws() { command aws --endpoint-url "$ENDPOINT" "$@"; }

aws s3 mb "s3://$BUCKET" 2>/dev/null || echo "El bucket $BUCKET ya existe"
aws s3 website "s3://$BUCKET" --index-document index.html --error-document index.html
aws s3api put-bucket-policy --bucket "$BUCKET" --policy "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Effect\":\"Allow\",\"Principal\":\"*\",\"Action\":\"s3:GetObject\",\"Resource\":\"arn:aws:s3:::$BUCKET/*\"}]}"
aws s3 sync "$SRC" "s3://$BUCKET" --delete --no-progress
echo "Objetos en s3://$BUCKET:"
aws s3 ls "s3://$BUCKET" --recursive --summarize | tail -2
