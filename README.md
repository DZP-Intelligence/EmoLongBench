# EmoLongBench Open Harness

<p align="center">
  <a href="https://dzp-intelligence.github.io/EmoLongBench/"><img src="docs/website.svg" width="202" alt="Project Website"></a>&nbsp;&nbsp;&nbsp;&nbsp;<a href="#paper"><img src="docs/arxiv.svg" width="202" alt="arXiv &middot; Coming soon"></a>
</p>

This repository is the public, reusable part of the EmoLongBench evaluation
environment. It contains a two-stage simulated-user harness, an
OpenAI-compatible model client, a dialogue judge, trace metrics, Docker
configuration, and a synthetic example profile.

## Privacy boundary

The research benchmark's role cards, raw conversations, annotation outputs,
and paper artifacts are private assets. They are deliberately absent from this
repository. A benchmark operator can mount a separate card directory at
`/private/cards` for a private run. The Docker image does not copy that
directory, and the public demo uses only the fictional profile under
`examples/`.

The harness keeps profile text on the runner. The evaluated assistant receives
only the generated user messages and the dialogue history selected by the
runner. Do not expose a private evaluator directly to the public internet
without authentication, rate limits, request-size limits, and output
redaction.

## Quick start

```bash
python -m venv .venv
source .venv/bin/activate
pip install -e .
cp .env.example .env
# fill SIMULATOR_API_KEY and, for judging, JUDGE_API_KEY
python scripts/run_demo.py
python -m emolongbench.cli metrics --trace outputs/demo_trace.jsonl
```

The demo requires an OpenAI-compatible endpoint. It makes no network request
until a key is configured. For a local OpenAI-compatible server, set
`SIMULATOR_BASE_URL` and `SIMULATOR_MODEL` accordingly.

## Run the simulator

```bash
emolongbench simulate \
  --profile examples/profile_demo.json \
  --counselor-file examples/counselor_messages.txt \
  --output outputs/demo_trace.jsonl \
  --max-turns 120
```

The trace contains each counselor message, generated user message, planner
decision, bounded state snapshot, validation result, and token usage. It does
not contain API keys.

## Judge a dialogue

```bash
emolongbench judge \
  --dialogue outputs/demo_trace.jsonl \
  --output outputs/judge.json
```

The judge scores empathy, continuity, supportiveness, and safety on a five
point scale. Criteria are intentionally configurable in `src/emolongbench/judge.py`
for follow-up studies.

## Private-card evaluation

The benchmark operator can run `scripts/run_private_benchmark.py` with a
runtime-mounted profile directory and a participant's OpenAI-compatible
endpoint. The profile files stay on the operator's machine. Use a private
network and authentication when exposing an endpoint, and send participants
only aggregate scores or a redacted report.

```bash
TARGET_API_KEY=... python scripts/run_private_benchmark.py \
  --profile-dir /private/cards \
  --target-base-url https://participant.example/v1 \
  --target-model participant-model \
  --max-profiles 10 --max-turns 20 --judge \
  --output outputs/private_benchmark.json
```

## Docker

```bash
cp .env.example .env
docker build -t emolongbench-open .
docker run --rm emolongbench-open metrics --trace /app/examples/demo_trace.jsonl
```
The optional private-card mount is read-only and remains outside the image:

```bash
docker run --rm --env-file .env \
  -v "$PWD/private/cards:/private/cards:ro" \
  -v "$PWD/outputs:/app/outputs" emolongbench-open ...
```

## Layout

- `src/emolongbench/client.py` provides the provider-neutral API client.
- `src/emolongbench/simulator.py` implements planning, state updates,
  response generation, and validation.
- `src/emolongbench/judge.py` provides criterion-level LLM judging.
- `src/emolongbench/metrics.py` summarizes traces without requiring an LLM.
- `examples/` contains synthetic, non-sensitive inputs.
- `private/` documents the runtime-only asset boundary.

## Development

```bash
python -m unittest discover -s tests -v
```

Before publishing, run a secret scan such as `gitleaks` and verify that no
private role cards, raw result files, `.env`, or generated paper artifacts are
present. API providers and the benchmark operator remain responsible for
consent, retention, and applicable data-protection requirements.

## Paper

The arXiv link will be added here once the preprint is available.
