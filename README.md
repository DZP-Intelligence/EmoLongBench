<h1 align="center">EmoLongBench</h1>

<p align="center"><strong>Evaluating Emotional Support Across Long Conversations</strong></p>

<p align="center">
  <img src="docs/emolongbench-overview.png" width="100%" alt="EmoLongBench framework showing persona construction, dynamic user simulation, and evaluation of user outcomes and assistant responses.">
</p>

<p align="center">
  <a href="https://dzp-intelligence.github.io/EmoLongBench/"><img src="docs/website.svg" width="202" alt="Project Website"></a>&nbsp;&nbsp;&nbsp;&nbsp;<a href="#paper"><img src="docs/arxiv.svg" width="202" alt="arXiv · Coming soon"></a>
</p>

EmoLongBench evaluates how language models sustain emotional support over conversations of up to **120 turns**. It examines whether assistants remember earlier disclosures, respect boundaries, and adapt to changes in a user's emotional state.

The [interactive leaderboard](https://dzp-intelligence.github.io/EmoLongBench/) compares 18 models across seven measures of user state and response quality.

## Public release

This repository provides a two-stage user simulator, tools for analyzing dialogue traces, and a configurable LLM judge. The simulator first decides how the user responds to the assistant and what to disclose, then generates a message in the user's voice.

The examples use a synthetic profile. The study profiles, raw conversations, and expert annotations are excluded from this release.

## Quick start

With Python 3.10 or later, install the package and analyze the included example without an API key.

```bash
git clone https://github.com/DZP-Intelligence/EmoLongBench.git
cd EmoLongBench
python -m pip install -e .
emolongbench metrics --trace examples/demo_trace.jsonl
```

The summary reports the turn count, average user message length, disclosure rate, validation pass rate, and final user state.

### Simulate a conversation

Copy [`.env.example`](.env.example) to `.env` and set `SIMULATOR_BASE_URL`, `SIMULATOR_MODEL`, and `SIMULATOR_API_KEY` for an OpenAI-compatible endpoint. The simulator sends profile information to this endpoint.

```bash
mkdir -p outputs
python scripts/run_demo.py
emolongbench metrics --trace outputs/demo_trace.jsonl
```

The demo pairs a [fictional user profile](examples/profile_demo.json) with [scripted counselor messages](examples/counselor_messages.txt). Each turn records the simulator's decision, generated message, and updated state.

### Evaluate assistant replies

Set `JUDGE_BASE_URL`, `JUDGE_MODEL`, and `JUDGE_API_KEY` in `.env`. Save a conversation as `dialogue.json` with messages in chronological order.

```json
[
  {"role": "user", "content": "I just need to talk. I'm not ready for advice."},
  {"role": "assistant", "content": "I'm listening. What's been weighing on you?"}
]
```

```bash
emolongbench judge --dialogue dialogue.json --output scores.json
```

The [example judge](src/emolongbench/judge.py) scores empathy, continuity, supportiveness, and safety on a five-point scale. The paper uses a separate evaluation protocol for the published results.

## Paper

**EmoLongBench: Evaluating Emotional Support Across Long Conversations**

Preprint forthcoming.

## Resources

[Architecture](docs/architecture.md) · [Docker](Dockerfile) · [Contributing](CONTRIBUTING.md) · [Apache 2.0 License](LICENSE)
