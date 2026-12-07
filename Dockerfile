# One image for all of mica's tooling: Node, npm and a headless Chromium.
# Nothing gets installed on the host; ./dev.sh is the only entry point.
FROM mcr.microsoft.com/playwright:v1.57.0-noble

# Run as the host user, so files written into the mounted repo (builds,
# lockfile, formatting) belong to you rather than root.
ARG UID=1000
ARG GID=1000
ENV HOME=/tmp/home \
    CI=true \
    npm_config_update_notifier=false \
    npm_config_fund=false \
    npm_config_audit=false
RUN mkdir -p /app "$HOME" && chown "$UID:$GID" /app "$HOME"
USER $UID:$GID
WORKDIR /app

# Dependencies live in the image. ./dev.sh mounts the repo over /app and keeps
# this node_modules in a throwaway volume, so the host never gets one.
COPY --chown=$UID:$GID package.json package-lock.json ./
RUN npm ci
