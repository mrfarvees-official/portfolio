#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

# PM2 keeps a separate process list for each Unix account.
check_app() {
  local pid code
  for attempt in {1..15}; do
    pid=$(pm2 pid farvees)
    if [[ "$pid" =~ ^[1-9][0-9]*$ ]]; then
      code=$(curl -s --max-time 3 -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/api/admin/experience) || code=000
      # This POST-only route returns 405 to GET. Older builds returned 404.
      if [[ "$code" == 405 ]]; then
        sleep 2
        if [[ "$(pm2 pid farvees)" == "$pid" ]]; then
          return 0
        fi
      fi
    fi
    sleep 1
  done
  echo "farvees failed the startup check. Inspect pm2 logs farvees --err --nostream" >&2
  return 1
}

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
  pm2 restart farvees || exit 1
  if [[ "$restored" == true ]]; then
    rm -rf -- "$previous"
  else
    echo "Inspect the previous deployment in $previous" >&2
  fi
  if (( status == 0 )); then
    check_app || exit 1
  fi
  exit "$status"
}

if [[ "${1:-}" == "--bootstrap" ]]; then
  npm ci --include=dev
  npm run build
  pm2 start npm --name farvees -- start
  check_app
  pm2 save
  exit 0
fi

previous=$(mktemp -d .deploy-XXXXXXXX)
pm2 stop farvees
trap restart EXIT
for dir in node_modules .next; do
  if [[ -d "$dir" ]]; then
    mv "$dir" "$previous/$dir"
  fi
done
npm ci --include=dev
npm run build
