#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
: "${V12_DIR:?Set V12_DIR to the private demo_v2 runtime}"
export PYTHONPATH="$PWD/src:$V12_DIR"
export PYTHONDONTWRITEBYTECODE=1 HF_HUB_OFFLINE=1 OMP_NUM_THREADS=1
umask 077
exec "${PYTHON:-python3}" operator/serve.py
