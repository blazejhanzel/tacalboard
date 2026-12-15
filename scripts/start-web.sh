#!/bin/bash
# tacalboard: Start Web dev container
# Usage: ./scripts/start-web.sh

echo "Stopping and removing existing web container if it exists..."
podman stop tcb-web || true
podman rm tcb-web || true

echo "Starting web container..."
podman run -it --rm \
    --name tcb-web \
    --workdir /mnt/web \
    --net host \
    -v ./:/mnt:z \
    node:24-slim npm run dev -- --host
