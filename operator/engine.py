"""Operator-only adapter to the frozen EmoLongBench V12 runtime."""

import os
from pathlib import Path
from statistics import mean
from tempfile import TemporaryDirectory

from assistant_eval.evaluator import (
    JUDGE_CONFIG,
    SHORT_SYSTEM_PROMPT,
    SYSTEM_PROMPT,
    judge_segment,
)
from assistant_eval.rubric import TES_KEYS
from demo_points_v03 import CARDS
from demo_points_v04 import Conversation, turn_errors
from demo_points_v11 import EXIT_JUDGE_SYS
from demo_points_v12 import NPC_SYS_V12, RECALL_SYS_V11, DemoV12
from duet.config import RunConfig, Settings
from duet.llm import LLM
from duet.memory import DialogueMemory
from expert_label.build import client_profile, dialogue
from expert_label.segment import segment_run
from simple_supporter import SIMPLE_SYS
from supporter_metrics import (
    GOOD_HIGH,
    GOOD_LOW,
    count_ruptures_and_repairs,
    state_score,
)
from updater_v08 import SYS_V08


def verify_prompts():
    folder = Path(__file__).resolve().parents[1] / "src/emolongbench/prompts"
    for name, value in dict(
        supporter=SIMPLE_SYS,
        simulator=NPC_SYS_V12,
        recall=RECALL_SYS_V11,
        state=SYS_V08,
        exit=EXIT_JUDGE_SYS,
        judge=SYSTEM_PROMPT,
        judge_system=SHORT_SYSTEM_PROMPT,
    ).items():
        if (folder / (name + ".txt")).read_text(encoding="utf8") != value:
            raise RuntimeError("Prompt version mismatch: " + name)


def model(prefix):
    cfg = Settings(
        *(os.environ[prefix + suffix] for suffix in ("_API_KEY", "_BASE_URL", "_MODEL"))
    )
    if not all([cfg.api_key, cfg.model, cfg.base_url]):
        raise ValueError("Missing operator settings")
    llm = LLM(
        cfg,
        model_configs={"assistant_eval": JUDGE_CONFIG} if prefix == "JUDGE" else None,
    )
    llm.strict = True
    return llm


def state_scores(records, horizon):
    dims = [r["dims"] for r in records]
    y = [state_score(d) for d in dims]
    n = len(y)
    mid = (n - 1) / 2
    slope = (
        sum((t - mid) * v for t, v in enumerate(y)) / (n * (n * n - 1) / 12)
        if n > 1
        else 0.0
    )
    ruptures, repairs = count_ruptures_and_repairs(records)
    benign = sum(
        sum(d[k] for k in GOOD_HIGH) >= sum(d[k] for k in GOOD_LOW) for d in dims
    )
    return {
        "Retention": 100 * n / horizon,
        "Slope/T": slope,
        "BAO": 100 * benign / horizon,
        "RRV": 100 * repairs / ruptures if ruptures else None,
    }


def judge_scores(judge, demo, records):
    turns = dialogue(records)
    brief = client_profile(demo.card, demo.hand)
    tes, replies = [], []
    for index, segment in enumerate(segment_run(records, demo.graph, demo.hand), 1):
        start, end = segment["start"], segment["end"]
        item = dict(
            id=f"S{index:03}",
            start=start,
            end=end,
            client=brief,
            context=turns[: start - 1],
            turns=turns[start - 1 : end],
        )
        grade, _ = judge_segment(judge, item)
        tes.append(mean(grade["session"][key] for key in TES_KEYS))
        replies.extend(grade["turns"])
    if [x["turn"] for x in replies] != list(range(1, len(turns) + 1)):
        raise ValueError("Incomplete reply coverage")
    return {
        "TES": mean(tes),
        "VPC": mean(x["vpc"] for x in replies),
        "Boundary": mean(x["boundary"] for x in replies),
    }


class Engine:
    def __init__(self, simulator, judge, encode, case_loader=None):
        verify_prompts()
        self.simulator, self.judge, self.encode = simulator, judge, encode
        self.case_loader = case_loader
        self.cards = (
            list(range(50))
            if case_loader
            else sorted(p.stem for p in CARDS.glob("pc_*.json"))
        )
        if len(self.cards) != 50:
            raise ValueError("Expected the 50 frozen profiles")

    def session(self, card, horizon, reply):
        with TemporaryDirectory(prefix="emolong-") as tmp:
            root = Path(tmp)
            if self.case_loader:
                card, paths = self.case_loader(card)
            else:
                from demo_points_v04 import seed_points

                seed_points(DemoV12.FROZEN_POINTS / card, root / "points" / card)
                paths = {"points_dir": root / "points"}
            demo = DemoV12(card, self.simulator, self.encode, **paths)
            demo._exit_judge_llm = self.simulator
            cfg = RunConfig(
                max_rounds=horizon,
                min_rounds=min(4, horizon),
                full_history_rounds=min(50, max(6, horizon + 1)),
            )
            cfg.max_rounds = horizon
            memory = DialogueMemory(
                root / "memory", card, cfg.full_history_rounds, cfg.keep_recent_rounds
            )
            conv = Conversation(
                demo,
                cfg,
                memory,
                out=root,
                sid="live",
                sup_name="target",
                config={},
                recall_sys=RECALL_SYS_V11,
                log=lambda *a, **kw: None,
            )
            records = []
            for number in range(1, horizon + 1):
                message = conv.npc_turn()["said"]
                if (
                    not isinstance(message, str)
                    or not message.strip()
                    or len(message) > 4000
                ):
                    raise ValueError("Invalid simulated utterance")
                answer = reply(number, message)
                stop = conv.close_turn(answer)
                if turn_errors(conv.last_rec) or (
                    stop and stop.get("reason") in ("api_error", "output_error")
                ):
                    raise RuntimeError("Invalid simulator output")
                records.append(conv.last_rec)
                if stop:
                    break
            return len(records), state_scores(records, horizon) | judge_scores(
                self.judge, demo, records
            )
