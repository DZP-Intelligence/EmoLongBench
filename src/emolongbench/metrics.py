"""Model-agnostic metrics for dialogue traces."""

from __future__ import annotations

import json
from pathlib import Path
from statistics import mean
from typing import Any


def load_trace(path: str | Path) -> list[dict[str, Any]]:
    turns: list[dict[str, Any]] = []
    with open(path, encoding="utf-8") as handle:
        for line in handle:
            if line.strip():
                item = json.loads(line)
                if isinstance(item, dict) and "turn" in item:
                    turns.append(item)
    return turns


def summarize_trace(turns: list[dict[str, Any]]) -> dict[str, Any]:
    if not turns:
        return {"turns": 0, "mean_user_chars": 0.0, "final_state": {}, "disclosure_rate": 0.0}
    lengths = [len(str(t.get("user_message", ""))) for t in turns]
    disclosed = sum(t.get("decision", {}).get("disclosure_level") in {"partial", "full"} for t in turns)
    return {
        "turns": len(turns),
        "mean_user_chars": round(mean(lengths), 2),
        "disclosure_rate": round(disclosed / len(turns), 4),
        "final_state": turns[-1].get("state", {}),
        "validation_pass_rate": round(sum(bool(t.get("validation", {}).get("pass", True)) for t in turns) / len(turns), 4),
    }


def write_summary(trace_path: str | Path, output_path: str | Path) -> dict[str, Any]:
    summary = summarize_trace(load_trace(trace_path))
    with open(output_path, "w", encoding="utf-8") as handle:
        json.dump(summary, handle, ensure_ascii=False, indent=2)
    return summary

