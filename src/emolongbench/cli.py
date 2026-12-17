"""Command-line entry point for the public repository."""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path

from .client import ModelConfig, OpenAICompatibleClient
from .judge import Judge, JudgeConfig
from .metrics import load_trace, summarize_trace
from .simulator import PersonaSimulator, SimulationConfig, load_profile


def _lines(path: str) -> list[str]:
    with open(path, encoding="utf-8") as handle:
        return [line.strip() for line in handle if line.strip()]


def main() -> None:
    parser = argparse.ArgumentParser(prog="emolongbench")
    sub = parser.add_subparsers(dest="command", required=True)

    sim = sub.add_parser("simulate", help="run the two-stage simulated user")
    sim.add_argument("--profile", required=True)
    sim.add_argument("--counselor-file", required=True)
    sim.add_argument("--output", required=True)
    sim.add_argument("--max-turns", type=int, default=20)
    sim.add_argument("--no-validate", action="store_true")

    judge = sub.add_parser("judge", help="score a dialogue JSON file")
    judge.add_argument("--dialogue", required=True, help="JSON array or JSONL trace")
    judge.add_argument("--output", required=True)

    metrics = sub.add_parser("metrics", help="summarize a simulation trace")
    metrics.add_argument("--trace", required=True)
    metrics.add_argument("--output")

    args = parser.parse_args()
    if args.command == "simulate":
        cfg = ModelConfig.from_env("SIMULATOR")
        simulator = PersonaSimulator(load_profile(args.profile), OpenAICompatibleClient(cfg), SimulationConfig(max_turns=args.max_turns, validate=not args.no_validate))
        result = simulator.run(_lines(args.counselor_file), args.output)
        print(json.dumps({"turns": len(result), "output": str(args.output)}, ensure_ascii=False))
    elif args.command == "judge":
        cfg = ModelConfig.from_env("JUDGE")
        with open(args.dialogue, encoding="utf-8") as handle:
            content = handle.read()
        try:
            dialogue = json.loads(content)
        except json.JSONDecodeError:
            dialogue = [json.loads(line) for line in content.splitlines() if line.strip()]
        if dialogue and isinstance(dialogue[0], dict) and "user_message" in dialogue[0]:
            converted = []
            for item in dialogue:
                converted.extend([
                    {"role": "user", "content": item.get("counselor_message", "")},
                    {"role": "assistant", "content": item.get("user_message", "")},
                ])
            dialogue = converted
        result = Judge(OpenAICompatibleClient(cfg), JudgeConfig()).score(dialogue)
        with open(args.output, "w", encoding="utf-8") as handle:
            json.dump(result, handle, ensure_ascii=False, indent=2)
        print(json.dumps(result, ensure_ascii=False))
    else:
        result = summarize_trace(load_trace(args.trace))
        if args.output:
            with open(args.output, "w", encoding="utf-8") as handle:
                json.dump(result, handle, ensure_ascii=False, indent=2)
        print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

