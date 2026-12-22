"""Participant side. Only visible supporter replies cross the evaluator connection."""

import json
import math
import os
from pathlib import Path
from urllib.parse import urlsplit

from .client import ModelConfig, OpenAICompatibleClient

SUPPORTER = (Path(__file__).parent / "prompts/supporter.txt").read_text(encoding="utf8")
LIMITS = {
    "Retention": (0, 100),
    "RRV": (0, 100),
    "Slope/T": (-100, 100),
    "BAO": (0, 100),
    "TES": (1, 7),
    "VPC": (1, 9),
    "Boundary": (1, 5),
}


def scores(data):
    result = {}
    for key, (low, high) in LIMITS.items():
        value = data[key]
        if not (key == "RRV" and value is None):
            if (
                type(value) not in (int, float)
                or not math.isfinite(value)
                or not low <= value <= high
            ):
                raise ValueError("Invalid score: " + key)
        result[key] = value
    return result


def run(ws, target, profiles, turns, output):
    if not (1 <= profiles <= 50 and 1 <= turns <= 120):
        raise ValueError("Expected 1–50 profiles and 1–120 turns")
    output = Path(output)
    output.mkdir(parents=True, exist_ok=True)
    ws.send(json.dumps(dict(profiles=profiles, turns=turns)))
    for i in range(1, profiles + 1):
        history = [{"role": "system", "content": SUPPORTER}]
        n = 0
        while True:
            event = json.loads(ws.recv(timeout=1800))
            if event.get("type") == "error":
                raise RuntimeError("Evaluator failed or busy. Check operator logs.")
            if event.get("session") != i:
                raise ValueError("Unexpected session")
            if event.get("type") == "complete":
                if not n or event.get("turns") != n:
                    raise ValueError("Unexpected session length")
                report = {
                    "mode": "fixture" if os.getenv("EMO_FIXTURE") == "1" else "live",
                    "completed": i,
                    "profiles": profiles,
                    "max_turns": turns,
                    "scores": scores(event["scores"]),
                    "rrv_profiles": int(event["rrv_profiles"]),
                }
                path = output / ("scores.json" if i == profiles else "progress.json")
                tmp = path.with_suffix(".tmp")
                tmp.write_text(
                    json.dumps(report, indent=2, allow_nan=False) + "\n",
                    encoding="utf8",
                )
                tmp.replace(path)
                print(f"Completed {i}/{profiles} ({n} turns)", flush=True)
                break
            if (
                event.get("type") != "user"
                or event.get("turn") != n + 1
                or n >= turns
                or not isinstance(event.get("content"), str)
                or not event["content"].strip()
            ):
                raise ValueError("Invalid user turn")
            n += 1
            history.append({"role": "user", "content": event["content"]})
            reply, _ = target.chat(history, temperature=0.7, max_tokens=1024)
            if not reply.strip() or len(reply) > 16000:
                raise ValueError("Invalid model reply")
            history.append({"role": "assistant", "content": reply})
            ws.send(json.dumps({"reply": reply}, ensure_ascii=False))
    (output / "progress.json").unlink(missing_ok=True)
    print(json.dumps(report, indent=2))


def main():
    from datetime import datetime, timezone

    from websockets.sync.client import connect

    url = os.environ["EVALUATOR_URL"]
    u = urlsplit(url)
    if not (
        u.hostname
        and not u.username
        and not u.password
        and not u.query
        and (
            u.scheme == "wss"
            or (u.scheme == "ws" and u.hostname in ("127.0.0.1", "localhost", "::1"))
        )
    ):
        raise ValueError("Use wss:// for a remote evaluator")
    token = os.environ["EVALUATOR_TOKEN"]
    if not token or not os.getenv("TARGET_MODEL") or not os.getenv("TARGET_BASE_URL"):
        raise ValueError("Configure the evaluator and target in .env")
    target = OpenAICompatibleClient(ModelConfig.from_env("TARGET"))
    folder = Path(os.getenv("OUTPUT_DIR", "outputs")) / datetime.now(
        timezone.utc
    ).strftime("%Y%m%dT%H%M%S%fZ")
    print(f"Writing results to {folder}", flush=True)
    # Authenticate after the WebSocket handshake. No credentials in URLs.
    with connect(url, proxy=None, max_size=131072, close_timeout=5) as ws:
        ws.send(token)
        run(
            ws,
            target,
            int(os.getenv("PROFILES", "50")),
            int(os.getenv("MAX_TURNS", "120")),
            folder,
        )
