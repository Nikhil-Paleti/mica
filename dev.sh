#!/usr/bin/env sh
# Everything in mica runs through this script, inside Docker.
#
#   ./dev.sh             build the image and serve the gallery on localhost
#   ./dev.sh verify      lint, typecheck, test and build
#   ./dev.sh lint|check|test|build|format
#   ./dev.sh shots [id...] screenshot gallery entries into shots/
#   ./dev.sh readme      redraw the README's showcase pictures
#   ./dev.sh theme '#hex' Material 3 colors from a seed, to paste in an app
#   ./dev.sh theme --accents  rewrite the ready-made accents, accents.css, and
#                        the same colors for Apple and Flutter apps
#   ./dev.sh flutter     check the Flutter package: format, analyze, test
#   ./dev.sh flutter|dart ... any of their commands, e.g. ./dev.sh dart format .
#   ./dev.sh npm ...     any npm command, e.g. ./dev.sh npm install bits-ui
#   ./dev.sh shell       a shell inside the image
#
# Behind a proxy that re-signs TLS, set NODE_EXTRA_CA_CERTS to its CA file and
# npm inside the image trusts it too. MICA_PORT picks the port (5173) and
# MICA_HOST the address it is published on (127.0.0.1, this machine only).
# MICA_BASE=/mica/ ./dev.sh build builds the docs site for that root.
set -eu

cd "$(dirname "$0")"
cmd=${1:-serve}
[ $# -gt 0 ] && shift

image=mica-dev
stage=node
case "$cmd" in flutter | dart) image=mica-flutter stage=flutter ;; esac
port=${MICA_PORT:-5173}
host=${MICA_HOST:-127.0.0.1}

# File changes don't reach the container as events from a Windows drive
# mounted in WSL (/mnt/c/...), so the server polls for them there.
poll=""
case "$PWD" in /mnt/?/*) poll=1 ;; esac

# An extra CA, when one is set, reaches the build as a secret and every run
# as a read-only file, so it never lands in the image.
ca=${NODE_EXTRA_CA_CERTS:-}
if [ -n "$ca" ] && [ ! -s "$ca" ]; then ca=""; fi

if [ -n "$ca" ]; then
  docker build --quiet --tag "$image" --target "$stage" --secret id=extra_ca,src="$ca" \
    --build-arg UID="$(id -u)" --build-arg GID="$(id -g)" . >/dev/null
else
  docker build --quiet --tag "$image" --target "$stage" \
    --build-arg UID="$(id -u)" --build-arg GID="$(id -g)" . >/dev/null
fi

tty=""
if [ -t 0 ] && [ -t 1 ]; then tty="-it"; fi

run() {
  # The repo is mounted over /app; the image's node_modules sits in an
  # anonymous volume so it never lands on the host. --rm removes both.
  # MICA_BASE, when set, is the docs site's root for a build.
  if [ -n "${MICA_BASE:-}" ]; then
    set -- --env MICA_BASE="$MICA_BASE" "$@"
  fi
  if [ -n "$ca" ]; then
    set -- --volume "$ca:/tmp/extra-ca.crt:ro" \
      --env NODE_EXTRA_CA_CERTS=/tmp/extra-ca.crt "$@"
  fi
  # shellcheck disable=SC2086
  docker run --rm $tty --init \
    --volume "$PWD:/app" \
    --volume /app/node_modules \
    "$@"
}

case "$cmd" in
  serve)
    # One gallery at a time: replace one left running, e.g. from before a
    # dependency change rebuilt the image.
    docker rm --force mica-gallery >/dev/null 2>&1 || true
    echo "mica gallery: http://localhost:$port"
    run --name mica-gallery --publish "$host:$port:5173" \
      --env MICA_POLL="$poll" "$image" \
      npx vite demo --host 0.0.0.0 --port 5173 --strictPort
    ;;
  verify | lint | check | test | build | format)
    run "$image" npm run "$cmd" -- "$@"
    ;;
  shots)
    run "$image" node scripts/shots.mjs "$@"
    ;;
  theme)
    run "$image" node scripts/theme.mjs "$@"
    ;;
  readme)
    run "$image" node scripts/readme.mjs
    ;;
  flutter | dart)
    if [ "$cmd $#" = "flutter 0" ]; then
      set -- sh -c "dart format --output none --set-exit-if-changed . &&
        flutter analyze && flutter test"
    else
      set -- "$cmd" "$@"
    fi
    # Packages sit in a volume of their own, so they download once.
    set -- --volume mica-pub:/tmp/home/.pub-cache "$image" "$@"
    if [ -n "$ca" ]; then
      set -- --volume "$ca:/etc/ssl/certs/ca-certificates.crt:ro" "$@"
    fi
    run "$@"
    ;;
  npm)
    run "$image" npm "$@"
    ;;
  shell)
    run "$image" bash
    ;;
  -h | --help | help)
    sed -n '2,15p' "$0" | sed 's/^# \{0,1\}//'
    ;;
  *)
    echo "unknown command: $cmd (try ./dev.sh help)" >&2
    exit 1
    ;;
esac
