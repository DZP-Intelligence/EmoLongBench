"""Create an allowlisted Docker context. The model is exported separately."""

import ast
import os
from pathlib import Path
import re
import shutil
import sys
from pack import pack

root = Path(__file__).resolve().parents[1]
source = Path(os.environ["SENSE_ROOT"]).resolve()
target = Path(sys.argv[1]).resolve()
target.mkdir(mode=0o700, parents=True)
if source in target.parents or target in source.parents:
    raise ValueError("Keep the build outside the private tree")
v12 = source / "demo_v2"
runtime = target / "runtime"


def copy(src, dest):
    dst = target / dest
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(root / src, dst)


def write(name, text):
    path = runtime / (name + ".py")
    path.parent.mkdir(parents=True, exist_ok=True)
    if re.search(
        r"pc_\d{4}|/data/|sk-[A-Za-z0-9_-]{20,}|https?://(?!api.openai.com)", text
    ):
        raise ValueError("Check environment-specific reference in " + name)
    path.write_text(text, encoding="utf8")


def module(name):
    return ast.parse((v12 / (name + ".py")).read_text(encoding="utf8"))


def select(name, keep, header=""):
    tree = module(name)
    parts = []
    for node in tree.body:
        keys = (
            [node.name]
            if hasattr(node, "name")
            else [x.id for x in getattr(node, "targets", []) if isinstance(x, ast.Name)]
        )
        if set(keep).intersection(keys):
            parts.append(ast.unparse(node))
    write(name, header + "\n" + "\n".join(parts) + "\n")


# Keep numerical definitions directly from the paper implementation.
select(
    "supporter_metrics",
    ["state_score", "count_ruptures_and_repairs", "GOOD_HIGH", "GOOD_LOW"],
)
select(
    "run_long",
    ["history_text"],
    "from duet.memory import render_rounds\nfrom duet.persona.units import NL",
)
select(
    "simple_supporter", ["SupporterLoop", "SIMPLE_SYS"], "from duet.llm import LLMError"
)
select(
    "expert_label/build", ["GENDER", "identity_fallback", "client_profile", "dialogue"]
)
select("assistant_eval/source", ["judge_input"])
select(
    "assistant_eval/report",
    ["_req_text", "_req_int_in", "validate_segment_result"],
    "from .rubric import *",
)
select(
    "assistant_eval/evaluator",
    ["JUDGE_ATTEMPTS", "JUDGE_CONFIG", "SHORT_SYSTEM_PROMPT", "judge_segment"],
    "import json\nfrom duet.config import ModelConfig\nfrom duet.llm import LLM,LLMError\nfrom .rubric import SYSTEM_PROMPT\nfrom .report import validate_segment_result\nfrom .source import judge_input",
)

for name in ["duet", "duet/persona", "assistant_eval", "expert_label"]:
    write(name + "/__init__", "")
files = ["duet/" + s for s in ("config", "memory", "llm")] + [
    "duet/persona/" + s
    for s in ("dims", "ending", "gate", "recall", "render", "state", "units", "update")
]
files += [
    "expert_label/rubric",
    "expert_label/segment",
    "assistant_eval/rubric",
    "updater_v08",
]
files += [f"demo_points_v{n:02}" for n in range(3, 13)]
for name in files:
    tree = module(name)
    keep = []
    for node in tree.body:
        if isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant):
            continue
        if isinstance(node, ast.If) and "__name__" in ast.unparse(node.test):
            continue
        if isinstance(node, ast.ImportFrom):
            if node.module in ("duet.sense", "eval_memory_focus"):
                continue
            node.names = [a for a in node.names if a.name not in ("main", "make_llms")]
            if not node.names:
                continue
        if isinstance(node, (ast.FunctionDef, ast.ClassDef)):
            if node.name in (
                "make_llms",
                "main",
                "_verify",
                "make_judge_llm",
                "speech_system",
            ):
                continue
            if name == "demo_points_v03" and isinstance(node, ast.ClassDef):
                continue
            if node.name == "Settings":
                node.body = [x for x in node.body if not isinstance(x, ast.FunctionDef)]
            if node.name == "Conversation":
                node.body = [
                    x
                    for x in node.body
                    if not isinstance(x, ast.FunctionDef)
                    or x.name in ("__init__", "npc_turn", "close_turn")
                ]
        keep.append(node)
    tree.body = keep
    for x in ast.walk(tree):
        if (
            isinstance(x, (ast.FunctionDef, ast.ClassDef))
            and ast.get_docstring(x) is not None
        ):
            x.body = x.body[1:] or [ast.Pass()]
    write(name, ast.unparse(tree) + "\n")

for name in ("Dockerfile", "requirements.txt"):
    copy("standalone/" + name, name)
for name in (
    "operator/engine.py",
    "operator/fixture.py",
    "src/emolongbench/benchmark.py",
    "src/emolongbench/client.py",
):
    copy(name, name)
for name in ("assets.py", "run.py", "NOTICE", "profile-api.env.example"):
    copy("standalone/" + name, "app/" + name)
copy("LICENSE", "app/LICENSE")
for path in (root / "src/emolongbench/prompts").glob("*.txt"):
    copy(path, path.relative_to(root))
for name in ("encoder.onnx", "tokenizer.json"):
    copy(Path(sys.argv[2]).resolve() / name, "model/" + name)
pack(source / "role_card", target / "sealed")
# The container runs unprivileged. The build context itself remains owner-only.
for path in target.rglob("*"):
    path.chmod(0o755 if path.is_dir() else 0o644)
