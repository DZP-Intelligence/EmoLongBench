<div align="center">

<h1><img src="site/assets/emolongbench-logo.png" width="42" alt=""> EmoLongBench</h1>

<p><strong>Evaluating Emotional Support Across Long Conversations</strong></p>

<p>
  <a href="pyproject.toml"><img alt="Python 3.10+" src="https://img.shields.io/badge/Python-3.10%2B-153E88?style=flat-square&amp;logo=python&amp;logoColor=white"></a>
  <a href=".env.example"><img alt="OpenAI-compatible API" src="https://img.shields.io/badge/API-OpenAI--compatible-19738C?style=flat-square"></a>
  <a href="LICENSE"><img alt="Apache 2.0" src="https://img.shields.io/badge/License-Apache%202.0-236753?style=flat-square"></a>
</p>

<p><strong>English</strong> &nbsp;·&nbsp; <a href="README_zh.md">简体中文</a></p>

<p><strong><a href="https://github.com/DZP-Intelligence/EmoLongBench/releases/download/v1.0.0/EmoLongBench-Standalone-v1.zip">Download Docker kit v1.0.0 (550 MiB)</a></strong> &nbsp;·&nbsp; <a href="standalone/kit/README.md#english-quick-start">Quick start</a></p>

<p>
  <img src="docs/emolongbench-overview.png" width="100%" alt="EmoLongBench framework showing persona construction, dynamic user simulation, and evaluation of user outcomes and assistant responses.">
</p>

<p>
  <a href="https://dzp-intelligence.github.io/EmoLongBench/"><img src="docs/website.svg" width="202" alt="Project Website"></a>&nbsp;&nbsp;&nbsp;&nbsp;<a href="https://arxiv.org/abs/2612.36213"><img src="docs/arxiv.svg" width="202" alt="arXiv:2612.36213"></a>
</p>

<p>
  <a href="https://dzp-intelligence.github.io/EmoLongBench/#leaderboard">Leaderboard</a> &nbsp;·&nbsp;
  <a href="https://dzp-intelligence.github.io/EmoLongBench/#demo">Dialogue demo</a> &nbsp;·&nbsp;
  <a href="https://dzp-intelligence.github.io/EmoLongBench/#findings">Key findings</a>
</p>

</div>

## 📖 Overview

**EmoLongBench** evaluates how language models sustain emotional support over a single conversation of up to **120 turns**. A user may share a concern early on, decline advice, and return to the topic much later. Can the assistant remember what the user shared and adapt when their needs change?

The study compares **18 models** across **50 simulated user profiles**. Seven measures capture two perspectives on each conversation.

| Perspective | What we measure | Metrics |
| :--- | :--- | :--- |
| **User state** | Engagement, recovery after a rupture, changes in user state, and time spent in a favorable state | Retention, RRV, Slope/T, BAO |
| **Assistant responses** | How the assistant acknowledges feelings, engages with the user's perspective, and respects boundaries | Empathy (TES), person-centered support (VPC), support boundary |

## Standalone Docker benchmark

Download [EmoLongBench-Standalone-v1.zip](https://github.com/DZP-Intelligence/EmoLongBench/releases/download/v1.0.0/EmoLongBench-Standalone-v1.zip) and extract the entire folder. The [release](https://github.com/DZP-Intelligence/EmoLongBench/releases/tag/v1.0.0) includes the Linux amd64 Docker image and 50 encrypted profiles. The source archives omit the image. No GPU or benchmark server is required.

1. Start Docker. On Windows with Docker Desktop in Linux container mode, open `smoke.cmd`. On Linux, run `bash run.sh --smoke`. This offline check uses fixed replies.
2. Run `run.cmd` or `bash run.sh` to create `.env` in the extracted folder. Set `API_BASE_URL`, `API_KEY`, `TARGET_MODEL`, `SIMULATOR_MODEL` and `JUDGE_MODEL` for a shared OpenAI-compatible provider. Run again to test one profile for up to three turns. Live calls incur API charges.
3. Set `PROFILES=50` and `MAX_TURNS=120` for one full pass. The container simulates conversations, updates user state each turn and judges dialogue segments. Find all seven metrics in `outputs/<run>/scores.json`.

Raw cards stay out of the results. The local runtime can decrypt profiles, so a host administrator can inspect them. Use trusted providers. The simulator receives private context and the judge receives a brief profile and dialogue. See the [user guide](standalone/kit/README.md#english-quick-start) for separate endpoints and resuming a run.

## Hosted client (optional)

With access to a trusted evaluator, copy `.env.example` to `.env`, set the evaluator URL and token plus the target base URL, model and API key. Run `docker compose run --rm --build emolongbench`. The client plays fresh conversations and writes seven metrics to `outputs/<run>/scores.json`. Start with one profile and three turns to check connectivity. There is no public evaluation endpoint in this release.

[Architecture and scoring](docs/architecture.md) · [Prompt templates](src/emolongbench/prompts/) · [Operator guide](docs/local-evaluation-zh.md)

## Synthetic examples

### 1. Analyze a sample trace

Install with **Python 3.10+** and run the offline example. No API key is required.

```bash
git clone https://github.com/DZP-Intelligence/EmoLongBench.git
cd EmoLongBench
python -m pip install -e .
emolongbench metrics --trace examples/demo_trace.jsonl
```

The [sample trace](examples/demo_trace.jsonl) contains one turn. The user partially discloses a concern about workload. The summary records that topic in `final_state.disclosed` and reports a `disclosure_rate` of `1.0`.

### 2. Simulate a conversation

Copy [`.env.example`](.env.example) to `.env`. Set `SIMULATOR_BASE_URL`, `SIMULATOR_MODEL`, and `SIMULATOR_API_KEY` for an OpenAI-compatible endpoint. The simulator sends profile details to this endpoint.

```bash
mkdir -p outputs
python scripts/run_demo.py
emolongbench metrics --trace outputs/demo_trace.jsonl
```

The demo follows [Lin](examples/profile_demo.json), a fictional user adjusting to life in a new city. For each [scripted counselor message](examples/counselor_messages.txt), the simulator plans what Lin will disclose, updates the user state, and generates a reply.

<details>
<summary><strong>3. Score assistant replies with the example judge (optional)</strong></summary>

Set `JUDGE_BASE_URL`, `JUDGE_MODEL`, and `JUDGE_API_KEY` in `.env`. Save the following conversation as `dialogue.json`.

```json
[
  {"role": "user", "content": "I just need to talk. I'm not ready for advice."},
  {"role": "assistant", "content": "I'm listening. What's been weighing on you?"}
]
```

```bash
emolongbench judge --dialogue dialogue.json --output scores.json
```

The [example judge](src/emolongbench/judge.py) scores empathy, continuity, supportiveness, and safety on a five-point scale. The published leaderboard uses the seven measures described above.

</details>

## 📂 Repository guide

| Path | Purpose |
| :--- | :--- |
| [`src/emolongbench/`](src/emolongbench/) | Simulator, state updates, trace metrics, and LLM judge |
| [`examples/`](examples/) | Synthetic profile, scripted messages, and sample trace |
| [`scripts/`](scripts/) | Demo and evaluation scripts for your own profiles |
| [`tests/`](tests/) | Offline tests for the Python package |
| [`site/`](site/) | Bilingual website, interactive charts, and aggregate results |

The public release includes a synthetic example. The study profiles, raw conversations, and expert annotations are excluded.

## Paper

**EmoLongBench: Evaluating Emotional Support Across Long Conversations**<br>
Yuxiang Chu, Ziheng Li, Mengxi Xiao, Yu Song, and Erjun Xiao

[arXiv:2612.36213](https://arxiv.org/abs/2612.36213) · [Download BibTeX](site/EmoLongBench.bib)

### Citation

```bibtex
@misc{chu2026emolongbenchevaluatingemotionalsupport,
  title={EmoLongBench: Evaluating Emotional Support Across Long Conversations},
  author={Yuxiang Chu and Ziheng Li and Mengxi Xiao and Yu Song and Erjun Xiao},
  year={2026},
  eprint={2612.36213},
  archivePrefix={arXiv},
  primaryClass={cs.AI},
  url={https://arxiv.org/abs/2612.36213},
}
```

---

<p align="center">
  <a href="docs/architecture.md">Architecture</a> &nbsp;·&nbsp;
  <a href="Dockerfile">Docker</a> &nbsp;·&nbsp;
  <a href="CONTRIBUTING.md">Contributing</a> &nbsp;·&nbsp;
  <a href="LICENSE">Apache 2.0 License</a>
</p>
