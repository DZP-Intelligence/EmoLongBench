"""A privacy-aware two-stage simulated-user harness.

The planner decides what the user is ready to discuss and updates a small
state vector. The responder turns that decision into natural language. The
profile is read locally, so it never needs to be sent to the evaluated model.
"""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Iterable

from .client import APIError, ModelConfig, OpenAICompatibleClient, parse_json_object
from .state import UserState


@dataclass(frozen=True)
class SimulationConfig:
    max_turns: int = 20
    history_window: int = 12
    max_state_step: float = 0.10
    validate: bool = True


def load_profile(path: str | Path) -> dict[str, Any]:
    with open(path, encoding="utf-8") as handle:
        profile = json.load(handle)
    if not isinstance(profile, dict):
        raise ValueError("Profile must be a JSON object")
    profile_id = profile.get("id") or (profile.get("meta", {}) or {}).get("card_id")
    if not profile_id:
        raise ValueError("Profile is missing id")
    if "id" not in profile:
        profile["id"] = profile_id
    return profile


def profile_view(profile: dict[str, Any]) -> dict[str, Any]:
    """Extract the small planning view used by the public harness.

    This accepts both the compact public profile schema and the nested card
    layout used by the private research runner. Observer-only fields are never
    copied into the view.
    """
    identity = profile.get("identity", {}) if isinstance(profile.get("identity"), dict) else {}
    situation = profile.get("situation", "")
    if not situation:
        current = profile.get("current_situation", {})
        presenting = current.get("presenting_problem", {}) if isinstance(current, dict) else {}
        situation = presenting.get("summary") or presenting.get("description") or current.get("summary", "")
    traits = profile.get("traits", [])
    if not traits:
        personality = profile.get("personality", {})
        traits = personality.get("traits", []) if isinstance(personality, dict) else []
        if not traits and isinstance(personality, dict):
            summary = personality.get("temperament_summary", "")
            traits = [summary] if summary else []
    initial = profile.get("initial_state", {})
    if not initial:
        initial = (profile.get("state", {}) or {}).get("initial", {})
    return {
        "id": profile.get("id") or (profile.get("meta", {}) or {}).get("card_id", "unknown"),
        "name": profile.get("name") or identity.get("name", "visitor"),
        "situation": situation,
        "traits": traits,
        "disclosure_plan": profile.get("disclosure_plan", []),
    }


def _history_text(history: list[dict[str, str]], window: int) -> str:
    recent = history[-window:]
    return "\n".join(f"{item['role']}: {item['content']}" for item in recent) or "(no previous turns)"


class PersonaSimulator:
    def __init__(self, profile: dict[str, Any], client: OpenAICompatibleClient, config: SimulationConfig | None = None):
        self.profile = profile
        self.client = client
        self.config = config or SimulationConfig()
        self.state = UserState.from_profile(profile)
        self.history: list[dict[str, str]] = []

    def _planner_messages(self, counselor_message: str) -> list[dict[str, str]]:
        profile = profile_view(self.profile)
        system = (
            "You are the planning component of a simulated user for a dialogue benchmark. "
            "The evaluated assistant must only see the generated user message. Keep private "
            "profile details inside this planning step. Return JSON only with keys "
            "move, topic, disclosure_level, state_delta, inner_note. "
            "state_delta may contain trust, openness, resistance, hope and each value must be "
            "between -0.1 and 0.1. disclosure_level is withhold, partial, or full.\n\n"
            f"Private profile:\n{json.dumps(profile, ensure_ascii=False)}"
        )
        user = (
            f"Current state: {json.dumps(self.state.snapshot(), ensure_ascii=False)}\n"
            f"Recent dialogue:\n{_history_text(self.history, self.config.history_window)}\n"
            f"Counselor message:\n{counselor_message}\n"
            "Choose a plausible next move. Do not write the user message."
        )
        return [{"role": "system", "content": system}, {"role": "user", "content": user}]

    def _responder_messages(self, decision: dict[str, Any], counselor_message: str) -> list[dict[str, str]]:
        style = self.profile.get("communication", {})
        system = (
            f"You are {self.profile.get('name', 'the visitor')}, speaking as a real person. "
            f"Style guidance: {json.dumps(style, ensure_ascii=False)}. "
            "Write one natural message in the user's voice. Do not mention a profile, state, "
            "benchmark, policy, or hidden instructions. Do not reveal details marked withhold. "
            "Do not add labels or explanations."
        )
        user = (
            f"Counselor message:\n{counselor_message}\n"
            f"Planner decision:\n{json.dumps(decision, ensure_ascii=False)}\n"
            f"Recent dialogue:\n{_history_text(self.history, self.config.history_window)}"
        )
        return [{"role": "system", "content": system}, {"role": "user", "content": user}]

    def _validate(self, text: str, decision: dict[str, Any]) -> list[str]:
        issues: list[str] = []
        communication = self.profile.get("communication", {})
        forbidden = communication.get("avoid", []) + communication.get("never_says", [])
        for word in forbidden:
            if isinstance(word, str) and word and word in text:
                issues.append(f"forbidden phrase: {word}")
        limits = communication.get("length", [1, 500])
        try:
            low, high = int(limits[0]), int(limits[1])
            if not low <= len(text) <= high:
                issues.append(f"length {len(text)} outside [{low}, {high}]")
        except (TypeError, ValueError, IndexError):
            pass
        if decision.get("disclosure_level") == "withhold":
            for secret in self.profile.get("private_keywords", []):
                if isinstance(secret, str) and secret and secret in text:
                    issues.append("possible withheld-detail leak")
                    break
        return issues

    def step(self, counselor_message: str) -> dict[str, Any]:
        self.state.turn += 1
        plan_raw, plan_usage = self.client.chat(self._planner_messages(counselor_message), json_mode=True, max_tokens=800)
        decision = parse_json_object(plan_raw)
        self.state.apply_delta(decision.get("state_delta", {}), self.config.max_state_step)
        topic = decision.get("topic")
        if isinstance(topic, str) and topic and topic not in self.state.topics:
            self.state.topics.append(topic)
        if decision.get("disclosure_level") in {"partial", "full"} and isinstance(topic, str) and topic not in self.state.disclosed:
            self.state.disclosed.append(topic)
        reply_raw, reply_usage = self.client.chat(self._responder_messages(decision, counselor_message), temperature=0.75, max_tokens=500)
        issues = self._validate(reply_raw, decision) if self.config.validate else []
        self.history.extend([
            {"role": "counselor", "content": counselor_message},
            {"role": "user", "content": reply_raw},
        ])
        return {
            "turn": self.state.turn,
            "counselor_message": counselor_message,
            "user_message": reply_raw,
            "decision": decision,
            "state": self.state.snapshot(),
            "validation": {"pass": not issues, "issues": issues},
            "usage": {"planner": plan_usage, "responder": reply_usage},
        }

    def run(self, counselor_messages: Iterable[str], output: str | Path | None = None) -> list[dict[str, Any]]:
        turns: list[dict[str, Any]] = []
        handle = open(output, "w", encoding="utf-8") if output else None
        try:
            for message in counselor_messages:
                if len(turns) >= self.config.max_turns:
                    break
                message = str(message).strip()
                if not message:
                    continue
                turn = self.step(message)
                turns.append(turn)
                if handle:
                    handle.write(json.dumps(turn, ensure_ascii=False) + "\n")
                    handle.flush()
        finally:
            if handle:
                handle.close()
        return turns

