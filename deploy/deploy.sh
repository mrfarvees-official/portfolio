#!/usr/bin/env bash
# Deploy farvees.xyz: pull, patch nginx, install nginx config, build, (re)start pm2.
# Run from anywhere on the server: ./deploy/deploy.sh
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SITE="farvees.xyz"

cd "$APP_DIR"

echo "==> git pull"
git pull --ff-only

echo "==> upgrade nginx to the latest packaged (patched) release"
sudo apt-get update -qq
sudo apt-get install -y --only-upgrade nginx

echo "==> nginx config"
sudo cp "deploy/$SITE" "/etc/nginx/sites-available/$SITE"
sudo ln -sf "/etc/nginx/sites-available/$SITE" "/etc/nginx/sites-enabled/$SITE"
sudo nginx -t
sudo systemctl reload nginx

echo "==> rebuild and restart farvees"
if sudo pm2 describe farvees >/dev/null 2>&1; then
  bash deploy/build.sh
else
  bash deploy/build.sh --bootstrap
fi

echo "==> deployed"
