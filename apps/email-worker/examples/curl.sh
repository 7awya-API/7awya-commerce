#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:?Set BASE_URL to the deployed Worker URL}"
API_SECRET="${API_SECRET:?Set API_SECRET first}"
TEST_EMAIL="${TEST_EMAIL:?Set TEST_EMAIL to a mailbox you control}"

curl -fsS "$BASE_URL/v1/email/send" \
  -H "Authorization: Bearer $API_SECRET" \
  -H "Content-Type: application/json" \
  --data "{\"to\":\"$TEST_EMAIL\",\"template\":\"welcome\",\"data\":{\"name\":\"GARHY TECH Test\",\"dashboardUrl\":\"https://garhy.ai/account\"}}"
