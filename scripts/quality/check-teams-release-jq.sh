#!/usr/bin/env bash
set -euo pipefail

workflow="$(dirname -- "${BASH_SOURCE[0]}")/../../.github/workflows/teams-release-notification.yml"
release_fields=$(awk '/jq -r .* release\.json/ { print }' "$workflow")

scratch=$(mktemp -d)
trap 'rm -rf -- "$scratch"' EXIT
cd "$scratch"

cat > release.json <<'JSON'
{"name":"Release 1.2.3","tag_name":"v1.2.3","html_url":"https://example.com/v1.2.3","author":{"login":"octocat"}}
JSON

bash -e -c "$release_fields" > actual
cat > expected <<'ENV'
RELEASE_NAME=Release 1.2.3
RELEASE_TAG=v1.2.3
RELEASE_URL=https://example.com/v1.2.3
AUTHOR=octocat
ENV
echo "Checking Teams release metadata with a named author"
diff -u expected actual

jq 'del(.name, .author)' release.json > release-fallback.json
mv release-fallback.json release.json
bash -e -c "$release_fields" > actual
cat > expected <<'ENV'
RELEASE_NAME=v1.2.3
RELEASE_TAG=v1.2.3
RELEASE_URL=https://example.com/v1.2.3
AUTHOR=unknown
ENV
echo "Checking Teams release metadata with a missing author and release name"
diff -u expected actual
