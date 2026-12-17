"""Small OpenAI-compatible chat client used by the simulator and judge.

The client deliberately uses environment variables and never writes credentials
to logs or result files. It works with OpenAI-compatible gateways and local
servers that expose ``/chat/completions``.
"""

from __future__ import annotations

import json
import os
import time
from dataclasses import dataclass
from typing import Any

import requests


def _load_dotenv(path: str = ".env") -> None:
    """Load a minimal ``KEY=value`` file without overriding the environment."""
    if not os.path.exists(path):
        return
    try:
        with open(path, encoding="utf-8") as handle:
            for raw in handle:
                line = raw.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, value = line.split("=", 1)
                key, value = key.strip(), value.strip().strip('"').strip("'")
                if key and key not in os.environ:
                    os.environ[key] = value
    except OSError:
        return


_load_dotenv()


class APIError(RuntimeError):
    """An API request failed or returned an unusable response."""


@dataclass(frozen=True)
class ModelConfig:
    base_url: str
    model: str
    api_key: str
    timeout: int = 120
    retries: int = 3

    @classmethod
    def from_env(cls, prefix: str, defaults: dict[str, str] | None = None) -> "ModelConfig":
        defaults = defaults or {}
        return cls(
            base_url=os.getenv(f"{prefix}_BASE_URL", defaults.get("base_url", "https://api.openai.com/v1")),
            model=os.getenv(f"{prefix}_MODEL", defaults.get("model", "gpt-4o-mini")),
            api_key=os.getenv(f"{prefix}_API_KEY", ""),
            timeout=int(os.getenv(f"{prefix}_TIMEOUT", "120")),
            retries=int(os.getenv(f"{prefix}_RETRIES", "3")),
        )


class OpenAICompatibleClient:
    def __init__(self, config: ModelConfig):
        if not config.api_key:
            raise APIError("API key is empty. Set the corresponding *_API_KEY environment variable.")
        self.config = config
        self.url = config.base_url.rstrip("/") + "/chat/completions"

    def chat(
        self,
        messages: list[dict[str, str]],
        *,
        temperature: float = 0.2,
        max_tokens: int = 1024,
        json_mode: bool = False,
        extra: dict[str, Any] | None = None,
    ) -> tuple[str, dict[str, Any]]:
        payload: dict[str, Any] = {
            "model": self.config.model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens,
        }
        if json_mode:
            payload["response_format"] = {"type": "json_object"}
        if extra:
            payload.update(extra)
        headers = {"Content-Type": "application/json", "Authorization": f"Bearer {self.config.api_key}"}
        last_error = "unknown error"
        for attempt in range(1, self.config.retries + 1):
            try:
                response = requests.post(self.url, headers=headers, json=payload, timeout=self.config.timeout)
                response.raise_for_status()
                data = response.json()
                content = ((data.get("choices") or [{}])[0].get("message") or {}).get("content")
                if not isinstance(content, str) or not content.strip():
                    raise APIError("The provider returned empty message content.")
                return content.strip(), data.get("usage", {})
            except (requests.RequestException, ValueError, APIError) as exc:
                last_error = str(exc)
                if attempt < self.config.retries:
                    time.sleep(min(2 ** attempt, 10))
        raise APIError(f"Chat request failed after {self.config.retries} attempts: {last_error}")


def parse_json_object(text: str) -> dict[str, Any]:
    """Parse a JSON object, tolerating a fenced response from a provider."""
    candidate = text.strip()
    if candidate.startswith("```"):
        candidate = candidate.strip("`").split("\n", 1)[-1]
    try:
        value = json.loads(candidate)
    except json.JSONDecodeError as exc:
        start, end = candidate.find("{"), candidate.rfind("}")
        if start < 0 or end <= start:
            raise APIError(f"Provider response was not valid JSON: {text[:200]}") from exc
        try:
            value = json.loads(candidate[start : end + 1])
        except json.JSONDecodeError as nested:
            raise APIError(f"Provider response was not valid JSON: {text[:200]}") from nested
    if not isinstance(value, dict):
        raise APIError("Expected a JSON object from the provider.")
    return value

