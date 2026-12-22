"""Single container entrypoint. Only aggregate metrics leave the process."""

import argparse
from contextlib import redirect_stdout, redirect_stderr
from datetime import datetime, timezone
import hashlib
import json
import logging
import os
from pathlib import Path
import random
import sys
from urllib.parse import urlsplit

sys.path.insert(0, "/app/sealed")
from assets import load_case, load_encoder
from engine import Engine, model
from emolongbench.benchmark import scores, SUPPORTER
from emolongbench.client import ModelConfig, OpenAICompatibleClient


def atomic(file, value):
    tmp = file.with_suffix(".tmp")
    tmp.write_text(json.dumps(value, allow_nan=False, indent=2) + "\n", encoding="utf8")
    tmp.replace(file)


def configure(mock):
    if mock:
        from fixture import start

        os.environ.update(NO_PROXY="127.0.0.1", no_proxy="127.0.0.1")
        start()
        os.environ.update(
            TARGET_BASE_URL="http://127.0.0.1:19861/v1",
            TARGET_MODEL="target",
            TARGET_API_KEY="fixture",
        )
    missing = []
    for role in ("TARGET", "SIMULATOR", "JUDGE"):
        for field, shared in (
            ("BASE_URL", "API_BASE_URL"),
            ("API_KEY", "API_KEY"),
            ("MODEL", None),
        ):
            name = role + "_" + field
            val = os.getenv(name, "").strip() or (
                os.getenv(shared, "").strip() if shared else ""
            )
            if not val:
                missing.append(name)
            os.environ[name] = val
        url = urlsplit(os.getenv(role + "_BASE_URL"))
        if url.hostname and (
            url.username
            or url.password
            or url.query
            or url.fragment
            or (
                url.scheme != "https"
                and not (
                    url.scheme == "http"
                    and (
                        mock
                        or os.getenv("ALLOW_HTTP") == "1"
                        or url.hostname in {"127.0.0.1", "localhost", "::1"}
                    )
                )
            )
        ):
            raise SystemExit(
                "Use an HTTPS base URL without credentials for "
                + role
                + " or opt in to a trusted HTTP endpoint with ALLOW_HTTP=1."
            )
        if not url.hostname:
            missing.append(role + "_BASE_URL")
    if missing:
        raise SystemExit(
            "Missing or invalid settings: "
            + ", ".join(sorted(set(missing)))
            + ". See profile-api.env.example or run --smoke."
        )


def bounds(name, default, upper):
    s = os.getenv(name) or str(default)
    if not s.isascii() or not s.isdigit() or len(s) > 6 or not 1 <= int(s) <= upper:
        raise SystemExit(f"{name} must be in 1..{upper}.")
    return int(s)


def evaluate():
    cli = argparse.ArgumentParser(
        description="Run the sealed 50-profile V12 benchmark. Configure models via --env-file."
    )
    cli.add_argument(
        "--smoke",
        action="store_true",
        help="Use local fixture responses only. No live scores.",
    )
    cli.add_argument(
        "--resume",
        metavar="RUN",
        help="Resume after the last complete profile in a previous run.",
    )
    args = cli.parse_args()
    count = bounds("PROFILES", 2 if args.smoke else 50, 50)
    horizon = bounds("MAX_TURNS", 3 if args.smoke else 120, 120)
    configure(args.smoke)
    logging.disable(logging.CRITICAL)
    if not Path("/dev/shm").is_dir() or not os.access("/dev/shm", os.W_OK):
        raise SystemExit("Shared memory is required.")
    import tempfile

    tempfile.tempdir = "/dev/shm"
    mode = "fixture" if args.smoke else "live"
    if args.smoke:
        print(
            "TEST ONLY. Fixed responses, no external APIs. Scores are not model results."
        )
    else:
        print(
            "Live evaluation. Configured providers receive dialogue and role-specific context. API charges may apply."
        )
    run = args.resume or datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
    if not run.isalnum() or len(run) > 60:
        raise SystemExit("Invalid run identifier")
    dest = Path("/outputs") / run
    if args.resume and not (dest / "progress.json").is_file():
        raise SystemExit("No unfinished run with this identifier.")
    dest.mkdir(exist_ok=bool(args.resume))
    print(f"Run {run} | {count} profiles | up to {horizon} turns | {dest}", flush=True)
    signature = hashlib.sha256(
        json.dumps(
            [
                os.environ[k + "_" + v]
                for k in ("SIMULATOR", "TARGET", "JUDGE")
                for v in ("BASE_URL", "MODEL")
            ]
        ).encode()
    ).hexdigest()
    params = dict(
        mode=mode,
        profiles=count,
        max_turns=horizon,
        configuration=signature,
        version="v12-local-1",
    )
    summary = dict(**params, completed=0, turns=0, rrv_profiles=0, sums={})
    progress = dest / "progress.json"
    if args.resume:
        summary = json.loads(progress.read_text())
        if any(summary.get(k) != v for k, v in params.items()):
            raise SystemExit(
                "Resume requires the original mode, providers, models, count and turn cap."
            )
    else:
        atomic(progress, summary)
    if os.getenv("DISABLE_REASONING_EFFORT") == "1":
        from duet.config import MODELS
        from dataclasses import replace

        for key in list(MODELS):
            MODELS[key] = replace(MODELS[key], effort=None)
    engine = Engine(
        model("SIMULATOR"), model("JUDGE"), load_encoder(), case_loader=load_case
    )
    target = OpenAICompatibleClient(ModelConfig.from_env("TARGET"))
    order = list(range(50))
    random.Random(20261222).shuffle(order)

    def report():
        means = {}
        for key, total in summary["sums"].items():
            n = summary["rrv_profiles"] if key == "RRV" else summary["completed"]
            means[key] = round(total / n, 6) if n else None
        return dict(
            mode=mode,
            completed=summary["completed"],
            max_turns=horizon,
            total_turns=summary["turns"],
            rrv_profiles=summary["rrv_profiles"],
            scores=scores(means),
        )

    for i in range(summary["completed"], count):
        print(f"Session {i + 1}/{count}", flush=True)
        history = [dict(role="system", content=SUPPORTER)]

        def reply(t, message, history=history):
            history.append(dict(role="user", content=message))
            answer, _ = target.chat(history, temperature=0.7, max_tokens=1024)
            if not answer.strip() or len(answer) > 16000:
                raise ValueError("Invalid target answer")
            history.append(dict(role="assistant", content=answer))
            if t % 10 == 0:
                print(f"  turn {t}", file=sys.__stdout__, flush=True)
            return answer

        # Prevent research debug output, traces and provider payloads from reaching stdout.
        with (
            open(os.devnull, "w") as sink,
            redirect_stdout(sink),
            redirect_stderr(sink),
        ):
            n, grade = engine.session(order[i], horizon, reply)
        for k, v in scores(grade).items():
            summary["sums"][k] = summary["sums"].get(k, 0) + (v or 0)
        summary["turns"] += n
        summary["rrv_profiles"] += int(grade["RRV"] is not None)
        summary["completed"] += 1
        atomic(progress, summary)
        print(f"  completed {n} turns", flush=True)
    result = report()
    atomic(dest / "scores.json", result)
    progress.unlink(missing_ok=True)
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    os.umask(0o077)
    try:
        evaluate()
    except Exception as exc:
        print(
            f"Evaluation stopped ({type(exc).__name__}). Check model settings, response formats and /outputs permissions. Use --resume RUN to retry.",
            file=sys.stderr,
        )
        raise SystemExit(1) from None
