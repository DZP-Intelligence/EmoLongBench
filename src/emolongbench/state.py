"""Public, minimal runtime state for a simulated user."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


DEFAULT_STATE = {"trust": 0.25, "openness": 0.25, "resistance": 0.55, "hope": 0.35}


@dataclass
class UserState:
    values: dict[str, float] = field(default_factory=lambda: dict(DEFAULT_STATE))
    turn: int = 0
    disclosed: list[str] = field(default_factory=list)
    topics: list[str] = field(default_factory=list)

    @classmethod
    def from_profile(cls, profile: dict[str, Any]) -> "UserState":
        initial = profile.get("initial_state", {})
        values = dict(DEFAULT_STATE)
        for key in values:
            try:
                if key in initial:
                    values[key] = max(0.0, min(1.0, float(initial[key])))
            except (TypeError, ValueError):
                continue
        return cls(values=values)

    def apply_delta(self, delta: dict[str, Any], max_step: float = 0.10) -> None:
        for key, raw in delta.items():
            if key not in self.values:
                continue
            try:
                value = max(-max_step, min(max_step, float(raw)))
            except (TypeError, ValueError):
                continue
            self.values[key] = max(0.0, min(1.0, self.values[key] + value))

    def snapshot(self) -> dict[str, Any]:
        return {
            "turn": self.turn,
            "values": {key: round(value, 4) for key, value in self.values.items()},
            "disclosed": list(self.disclosed),
            "topics": list(self.topics),
        }

