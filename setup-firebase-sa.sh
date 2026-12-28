#!/usr/bin/env bash
set -euo pipefail

# Opretter en GCP Service Account til GitHub Actions Firebase Hosting deploy
# og gemmer nøglen som GitHub Secret (GOOGLE_APPLICATION_CREDENTIALS).
# Brug:
#   ./setup-firebase-sa.sh <gcp-project-id> [--sync-env]

PROJECT_ID="${1:-}"
SYNC_ENV="${2:-}"

if [[ -z "$PROJECT_ID" ]]; then
  echo "Brug: $0 <gcp-project-id> [--sync-env]" >&2
  exit 1
fi

for cmd in gcloud gh; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "Fejl: '$cmd' er ikke installeret eller ikke i PATH." >&2
    exit 1
  fi
done

SA_NAME="github-actions-deploy"
SA_EMAIL="${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"
KEY_FILE="$(mktemp -t firebase-sa-key.XXXXXX.json)"

cleanup() {
  rm -f "$KEY_FILE"
}
trap cleanup EXIT

if gcloud iam service-accounts describe "$SA_EMAIL" --project "$PROJECT_ID" >/dev/null 2>&1; then
  echo "Service account '$SA_EMAIL' findes allerede — genbruger den."
else
  echo "Opretter service account '$SA_NAME' i projekt '$PROJECT_ID'..."
  gcloud iam service-accounts create "$SA_NAME" \
    --project "$PROJECT_ID" \
    --display-name "GitHub Actions Firebase Hosting Deploy"
fi

echo "Tildeler rollen roles/firebase.admin..."
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/firebase.admin" >/dev/null

echo "Opretter og henter JSON-nøgle..."
gcloud iam service-accounts keys create "$KEY_FILE" \
  --iam-account="$SA_EMAIL" \
  --project "$PROJECT_ID"

echo "Sætter GitHub Secret GOOGLE_APPLICATION_CREDENTIALS..."
gh secret set GOOGLE_APPLICATION_CREDENTIALS < "$KEY_FILE"

if [[ "$SYNC_ENV" == "--sync-env" ]]; then
  if [[ ! -f .env.local ]]; then
    echo "Fejl: .env.local blev ikke fundet i denne mappe." >&2
    exit 1
  fi
  echo "Synkroniserer FIREBASE_*-variabler fra .env.local til GitHub Secrets..."
  while IFS= read -r line || [[ -n "$line" ]]; do
    line="${line%$'\r'}"
    [[ -z "$line" || "$line" =~ ^[[:space:]]*# ]] && continue
    key="${line%%=*}"
    val="${line#*=}"
    val="${val#\"}"
    val="${val%\"}"
    val="${val#\'}"
    val="${val%\'}"
    case "$key" in
      FIREBASE_API_KEY|FIREBASE_AUTH_DOMAIN|FIREBASE_PROJECT_ID|FIREBASE_APP_ID|FIREBASE_ALLOWED_EMAILS)
        echo "  -> $key"
        printf '%s' "$val" | gh secret set "$key"
        ;;
    esac
  done < .env.local
fi

echo "Færdig! GOOGLE_APPLICATION_CREDENTIALS er nu sat i GitHub (og den lokale nøglefil er slettet)."
