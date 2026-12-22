#!/usr/bin/env bash
# Linux operator only. This launcher starts and removes a private worker per run.
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
mode=${1:---smoke}
case "$mode" in
  --smoke) network=none ;;
  --live) network=host ;;
  *) echo "usage: $0 [--smoke|--live]" >&2; exit 2 ;;
esac
: "${SENSE_ROOT:?Set SENSE_ROOT to the private SenseAgent directory}"
: "${PY_ENV:?Set PY_ENV to the trusted Python runtime directory}"
encoder=models--sentence-transformers--paraphrase-multilingual-MiniLM-L12-v2
cache=${HF_CACHE:-$HOME/.cache/huggingface/hub}/$encoder
test -d "$cache" && test -d "$SENSE_ROOT/role_card" && test -x "$PY_ENV/bin/python" || {
    echo "Missing encoder, card directory, or runtime"; exit 1; }
image=emolongbench-bench:local
work=$(mktemp -d)
worker=
cleanup() {
    if [[ -n "$worker" ]]; then docker rm -f "$worker" >/dev/null 2>&1 || true; fi
    rm -rf -- "$work"
}
trap cleanup EXIT
trap 'exit 130' INT TERM
mkdir -p outputs "$work/runtime"
# Do not mount research outputs, .env files, or credentials from a research checkout.
(
    cd "$SENSE_ROOT/demo_v2"
    cp --parents *.py assistant_eval/*.py expert_label/*.py duet/*.py duet/persona/*.py "$work/runtime/"
    # index_runs imports the model registry. No registry or provider keys needed for scoring.
    echo "models: {}" > "$work/runtime/supporters.yaml"
)
export EVALUATOR_TOKEN=$(python3 -c 'import secrets;print(secrets.token_hex(32))')
export EVALUATOR_PORT=$(python3 -c 'import socket;s=socket.socket();s.bind(("127.0.0.1",0));print(s.getsockname()[1])')
export EVALUATOR_URL=ws://127.0.0.1:$EVALUATOR_PORT/v1/benchmark
if [[ $mode == --smoke ]]; then
    worker_env=(-e LOCAL_FIXTURE=1)
    export TARGET_BASE_URL=http://127.0.0.1:19861/v1 TARGET_MODEL=target TARGET_API_KEY=fixture
    export PROFILES=${PROFILES:-2} MAX_TURNS=${MAX_TURNS:-3}
    client_env=(-e EMO_FIXTURE=1 -e TARGET_BASE_URL -e TARGET_MODEL -e TARGET_API_KEY -e PROFILES -e MAX_TURNS)
    dest=$PWD/outputs/smoke
    echo 'TEST ONLY: local fixture scores, no external network or live model.'
else
    test -f operator.env && test -f .env || { echo "Missing operator.env or .env"; exit 1; }
    worker_env=(--env-file operator.env -e LOCAL_FIXTURE=0)
    client_env=(--env-file .env -e OUTPUT_DIR=/app/outputs)
    dest=$PWD/outputs/live
fi
mkdir -p "$dest"
docker build --network="${BUILD_NETWORK:-default}" -t "$image" .
common=(--read-only --cap-drop=ALL --security-opt no-new-privileges:true)
worker=$(docker run -d "${common[@]}" --network="$network" --tmpfs /tmp:rw,noexec,nosuid,size=256m \
    -v "$PY_ENV:/opt/runtime:ro" -v "$cache:/cache/hub/$encoder:ro" \
    -v "$work/runtime:/private/demo_v2:ro" -v "$SENSE_ROOT/role_card:/private/role_card:ro" \
    -v "$PWD/operator:/app/operator:ro" -e HF_HOME=/cache -e HF_HUB_OFFLINE=1 \
    -e OMP_NUM_THREADS=1 -e PYTHONPATH=/app/src:/private/demo_v2 \
    "${worker_env[@]}" -e EVALUATOR_PORT -e EVALUATOR_TOKEN \
    --entrypoint /opt/runtime/bin/python "$image" -B /app/operator/serve.py)
for i in $(seq 1 120); do
    if docker logs "$worker" 2>&1 | grep -q 'Evaluator listening on loopback'; then break; fi
    if [[ $(docker inspect -f '{{.State.Running}}' "$worker") != true || $i == 120 ]]; then
        docker logs --tail 12 "$worker" >&2; exit 1
    fi
    sleep 1
done
if [[ $mode == --smoke ]]; then network=container:$worker; fi
docker run --rm "${common[@]}" --network="$network" "${client_env[@]}" -e EVALUATOR_URL \
    -e EVALUATOR_TOKEN -v "$dest:/app/outputs" "$image" benchmark
echo "Results: $dest"
