#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

# Keep the previous build runnable if installation or compilation fails.
restart() {
  local status=$?
  trap - EXIT
  set +e
  local restored=true
  if (( status != 0 )); then
    for dir in node_modules .next; do
      if [[ -d "$previous/$dir" ]]; then
        if [[ -e "$dir" ]]; then
          mv "$dir" "$previous/failed-$dir" || restored=false
        fi
        mv -T "$previous/$dir" "$dir" || restored=false
      fi
    done
  fi
  sudo -n pm2 restart farvees || exit 1
  if [[ "$restored" == true ]]; then
    rm -rf -- "$previous"
  else
    echo "Inspect the previous deployment in $previous" >&2
  fi
  exit "$status"
}

if [[ "${1:-}" == "--bootstrap" ]]; then
  npm ci --include=dev
  npm run build
  sudo pm2 start npm --name farvees -- start
  sudo pm2 save
  exit 0
fi

previous=$(mktemp -d .deploy-XXXXXXXX)
sudo -n pm2 stop farvees
trap restart EXIT
for dir in node_modules .next; do
  if [[ -d "$dir" ]]; then
    mv "$dir" "$previous/$dir"
  fi
done
npm ci --include=dev
npm run build
