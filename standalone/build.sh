#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
: "${SENSE_ROOT:?Set the private V12 root}"
: "${ENCODER_DIR:?Set the exported ONNX directory}"
: "${PYTHON:=python3}"
mkdir -p dist
work=$(mktemp -d "$PWD/dist/build.XXXXXXXX")
trap 'rm -rf -- "$work"' EXIT
"$PYTHON" standalone/stage.py "$work/context" "$ENCODER_DIR"
docker build --network="${BUILD_NETWORK:-default}" -t "${IMAGE:-emolongbench-standalone:v1}" "$work/context"
