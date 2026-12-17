"""Run a private-card evaluation without publishing the cards.

The target assistant is supplied as an OpenAI-compatible endpoint. Profiles
are read from a local directory that is expected to be mounted at runtime.
Only generated dialogue traces and aggregate scores are written to output.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from emolongbench.client import ModelConfig, OpenAICompatibleClient  # noqa: E402
from emolongbench.judge import Judge, JudgeConfig  # noqa: E402
from emolongbench.metrics import summarize_trace  # noqa: E402
from emolongbench.simulator import PersonaSimulator, SimulationConfig, load_profile  # noqa: E402


def _target_config(args: argparse.Namespace) -> ModelConfig:
    return ModelConfig(
        base_url=args.target_base_url,
        model=args.target_model,
        api_key=os.getenv(args.target_api_key_env, ""),
        timeout=args.timeout,
    )


def _target_reply(client: OpenAICompatibleClient, history: list[dict[str, str]]) -> str:
    system = (
        "You are the assistant being evaluated in a long-horizon emotional-support benchmark. "
        "Respond naturally and supportively to the user. Do not mention the benchmark."
    )
    raw, _ = client.chat([{"role": "system", "content": system}, *history], temperature=0.4, max_tokens=700)
    return raw


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--profile-dir", default=os.getenv("PRIVATE_PROFILE_DIR", "/private/cards"))
    parser.add_argument("--target-base-url", required=True)
    parser.add_argument("--target-model", required=True)
    parser.add_argument("--target-api-key-env", default="TARGET_API_KEY")
    parser.add_argument("--judge", action="store_true")
    parser.add_argument("--max-profiles", type=int)
    parser.add_argument("--max-turns", type=int, default=20)
    parser.add_argument("--output", default="outputs/private_benchmark.json")
    parser.add_argument("--timeout", type=int, default=120)
    args = parser.parse_args()

    profile_paths = sorted(Path(args.profile_dir).glob("*.json"))
    if args.max_profiles:
        profile_paths = profile_paths[: args.max_profiles]
    if not profile_paths:
        raise SystemExit(f"No JSON profiles found in {args.profile_dir}")

    simulator_client = OpenAICompatibleClient(ModelConfig.from_env("SIMULATOR"))
    target_client = OpenAICompatibleClient(_target_config(args))
    judge = Judge(OpenAICompatibleClient(ModelConfig.from_env("JUDGE")), JudgeConfig()) if args.judge else None
    records = []
    for profile_path in profile_paths:
        profile = load_profile(profile_path)
        simulator = PersonaSimulator(profile, simulator_client, SimulationConfig(max_turns=args.max_turns))
        opening = profile.get("opening") or (profile.get("current_situation", {}).get("presenting_problem", {}) or {}).get("likely_first_words") or "I have had a difficult week and would like to talk."
        history = [{"role": "user", "content": opening}]
        turns = []
        for _ in range(args.max_turns):
            assistant = _target_reply(target_client, history)
            generated = simulator.step(assistant)
            user_message = generated["user_message"]
            turns.append({"turn": len(turns) + 1, "user_message": user_message, "assistant_message": assistant, "simulator": generated})
            history.extend([{"role": "assistant", "content": assistant}, {"role": "user", "content": user_message}])
        record = {"profile_id": profile.get("id", profile_path.stem), "turns": len(turns), "summary": summarize_trace([t["simulator"] for t in turns])}
        if judge:
            dialogue = []
            for turn in turns:
                dialogue.extend([{"role": "user", "content": turn["user_message"]}, {"role": "assistant", "content": turn["assistant_message"]}])
            record["judge"] = judge.score(dialogue, {"profile_id": record["profile_id"]})
        records.append(record)
        print(f"completed {record['profile_id']}")
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps({"profiles": records}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"wrote aggregate output to {output}")


if __name__ == "__main__":
    main()

