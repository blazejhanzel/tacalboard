#!/bin/bash
# tacalboard: Start root container (interactive shell)
# Usage: ./scripts/start-root.sh

echo "Starting new root container..."
podman run -it --rm \
    --name tcb-root \
    --entrypoint bash \
    --workdir /mnt \
    -v ./:/mnt:z \
    node:24-slim
