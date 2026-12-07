#!/usr/bin/env sh
# Everything in mica runs through this script, inside Docker.
#
#   ./dev.sh             build the image and serve the gallery on localhost
#   ./dev.sh verify      lint, typecheck, test and build
#   ./dev.sh lint|check|test|build|format
#   ./dev.sh shots [id...] screenshot gallery entries into shots/
#   ./dev.sh npm ...     any npm command, e.g. ./dev.sh npm install bits-ui
#   ./dev.sh shell       a shell inside the image
set -eu

cd "$(dirname "$0")"
image=mica-dev
port=${MICA_PORT:-5173}

docker build --quiet --tag "$image" \
  --build-arg UID="$(id -u)" --build-arg GID="$(id -g)" . >/dev/null

tty=""
if [ -t 0 ] && [ -t 1 ]; then tty="-it"; fi

run() {
  # The repo is mounted over /app; the image's node_modules sits in an
  # anonymous volume so it never lands on the host. --rm removes both.
  # shellcheck disable=SC2086
  docker run --rm $tty --init \
    --volume "$PWD:/app" \
    --volume /app/node_modules \
    "$@"
}

cmd=${1:-serve}
[ $# -gt 0 ] && shift

case "$cmd" in
  serve)
    # One gallery at a time: replace one left running, e.g. from before a
    # dependency change rebuilt the image.
    docker rm --force mica-gallery >/dev/null 2>&1 || true
    echo "mica gallery: http://localhost:$port"
    run --name mica-gallery --publish "127.0.0.1:$port:5173" "$image" \
      npx vite demo --host 0.0.0.0 --port 5173 --strictPort
    ;;
  verify | lint | check | test | build | format)
    run "$image" npm run "$cmd" -- "$@"
    ;;
  shots)
    run "$image" node scripts/shots.mjs "$@"
    ;;
  npm)
    run "$image" npm "$@"
    ;;
  shell)
    run "$image" bash
    ;;
  -h | --help | help)
    sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//'
    ;;
  *)
    echo "unknown command: $cmd (try ./dev.sh help)" >&2
    exit 1
    ;;
esac
