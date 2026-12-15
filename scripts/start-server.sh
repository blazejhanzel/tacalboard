#!/bin/bash
# tacalboard: Start Server dev container
# Usage: ./scripts/start-server.sh

echo "Stopping and removing existing server container if it exists..."
podman stop tcb-server || true
podman rm tcb-server || true

echo "Starting server container..."
podman run -it --rm \
    --name tcb-server \
    --workdir /mnt/server \
    --net host \
    -v ./:/mnt:z \
    node:24-slim npm run dev
