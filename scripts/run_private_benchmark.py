"""Run a bounded private-card evaluation without publishing the cards.

Profile files are read only by the operator. The output is intentionally
anonymous and contains aggregate summaries rather than profile text, evidence,
or raw transcripts.
"""

from __future__ import annotations

import argparse
import ipaddress
import json
import os
import socket
import sys
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from emolongbench.client import ModelConfig, OpenAICompatibleClient  # noqa: E402
from emolongbench.judge import Judge, JudgeConfig  # noqa: E402
from emolongbench.metrics import summarize_trace  # noqa: E402
from emolongbench.simulator import PersonaSimulator, SimulationConfig, load_profile  # noqa: E402

MAX_PROFILES = 100
MAX_TURNS = 120


def _validate_target_url(value: str) -> str:
    parsed = urlparse(value)
    if parsed.scheme != "https" and os.getenv("ALLOW_INSECURE_TARGET") != "1":
        raise SystemExit("target base URL must use https://")
    if parsed.username or parsed.password or not parsed.hostname:
        raise SystemExit("target base URL must not contain credentials")
    if os.getenv("ALLOW_PRIVATE_TARGET") != "1":
        try:
            addresses = {item[4][0] for item in socket.getaddrinfo(parsed.hostname, parsed.port or 443, type=socket.SOCK_STREAM)}
        except socket.gaierror as exc:
            raise SystemExit(f"could not resolve target base URL: {exc}") from exc
        for address in addresses:
            ip = ipaddress.ip_address(address)
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved:
                raise SystemExit("target base URL resolves to a private or local address")
    return value.rstrip("/")


def _target_config(args: argparse.Namespace) -> ModelConfig:
    return ModelConfig(
        base_url=_validate_target_url(args.target_base_url),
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


def _judge_aggregate(result: dict[str, object], config: JudgeConfig) -> dict[str, object]:
    """Drop evidence, metadata, and usage that may quote private dialogue."""
    keep = (*config.criteria, "overall")
    return {key: result[key] for key in keep if key in result and isinstance(result[key], (int, float))}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--profile-dir", default=os.getenv("PRIVATE_PROFILE_DIR", "/private/cards"))
    parser.add_argument("--target-base-url", required=True)
    parser.add_argument("--target-model", required=True)
    parser.add_argument("--target-api-key-env", default="TARGET_API_KEY")
    parser.add_argument("--judge", action="store_true")
    parser.add_argument("--max-profiles", type=int, default=MAX_PROFILES)
    parser.add_argument("--max-turns", type=int, default=20)
    parser.add_argument("--output", default="outputs/private_benchmark.json")
    parser.add_argument("--timeout", type=int, default=120)
    args = parser.parse_args()
    if not 1 <= args.max_profiles <= MAX_PROFILES:
        raise SystemExit(f"--max-profiles must be between 1 and {MAX_PROFILES}")
    if not 1 <= args.max_turns <= MAX_TURNS:
        raise SystemExit(f"--max-turns must be between 1 and {MAX_TURNS}")

    profile_paths = sorted(Path(args.profile_dir).glob("*.json"))[: args.max_profiles]
    if not profile_paths:
        raise SystemExit(f"No JSON profiles found in {args.profile_dir}")

    simulator_client = OpenAICompatibleClient(ModelConfig.from_env("SIMULATOR"))
    target_client = OpenAICompatibleClient(_target_config(args))
    judge_config = JudgeConfig()
    judge = Judge(OpenAICompatibleClient(ModelConfig.from_env("JUDGE")), judge_config) if args.judge else None
    records = []
    for index, profile_path in enumerate(profile_paths, start=1):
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
        record = {"profile_index": index, "turns": len(turns), "summary": summarize_trace([t["simulator"] for t in turns])}
        if judge:
            dialogue = []
            for turn in turns:
                dialogue.extend([{"role": "user", "content": turn["user_message"]}, {"role": "assistant", "content": turn["assistant_message"]}])
            record["judge"] = _judge_aggregate(judge.score(dialogue, {"profile_index": index}), judge_config)
        records.append(record)
        print(f"completed profile {index}/{len(profile_paths)}")
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps({"profiles": records}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"wrote aggregate output to {output}")


if __name__ == "__main__":
    main()

