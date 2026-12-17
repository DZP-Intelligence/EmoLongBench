"""Run a short demo against the configured simulator API."""

from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from emolongbench.client import ModelConfig, OpenAICompatibleClient  # noqa: E402
from emolongbench.simulator import PersonaSimulator, SimulationConfig, load_profile  # noqa: E402


def main() -> None:
    profile = load_profile(ROOT / "examples" / "profile_demo.json")
    messages = (ROOT / "examples" / "counselor_messages.txt").read_text(encoding="utf-8").splitlines()
    simulator = PersonaSimulator(load_profile(ROOT / "examples" / "profile_demo.json"), OpenAICompatibleClient(ModelConfig.from_env("SIMULATOR")), SimulationConfig(max_turns=5))
    result = simulator.run(messages, ROOT / "outputs" / "demo_trace.jsonl")
    print(f"Generated {len(result)} turns in outputs/demo_trace.jsonl")


if __name__ == "__main__":
    main()

