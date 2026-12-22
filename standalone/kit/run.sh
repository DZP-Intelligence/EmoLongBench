#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
image=emolongbench-standalone:v1
archive=EmoLongBench-standalone-v1-linux-amd64.tar.gz
if ! docker image inspect "$image" >/dev/null 2>&1; then
    docker load -i "$archive"
fi
mkdir -p outputs
opts=(--rm --read-only --cap-drop ALL --security-opt no-new-privileges --shm-size=128m
      --user "$(id -u):$(id -g)" -v "$PWD/outputs:/outputs")
if [[ ${1:-} == --smoke ]]; then
    docker run "${opts[@]}" --network none "$image" --smoke
    exit 0
fi
if [[ ! -f .env ]]; then
    cp .env.example .env
    echo 'Created .env. Fill in your API settings and run again.'
    exit 1
fi
docker run "${opts[@]}" --env-file .env "$image" "$@"
