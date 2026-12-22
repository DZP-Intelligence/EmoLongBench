import contextlib
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from types import SimpleNamespace

from emolongbench.benchmark import run, scores
from emolongbench.cli import as_dialogue

root = Path(__file__).resolve().parents[1]


def module(name, path):
    spec = importlib.util.spec_from_file_location(name, root / path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


server = module("server", "operator/serve.py")
private = module("private", "scripts/run_private_benchmark.py")
grade = dict(TES=5, VPC=6, Boundary=4, Retention=50, RRV=None, BAO=25)
grade["Slope/T"] = -0.5


class Socket:
    request = SimpleNamespace(path="/v1/benchmark")

    def __init__(self, events):
        self.input = iter(events)
        self.sent = []
        self.closed = None

    def send(self, raw):
        self.sent.append(json.loads(raw))

    def recv(self, timeout):
        event = next(self.input)
        return event if isinstance(event, str) else json.dumps(event)

    def close(self, code, reason):
        self.closed = code


class Evaluation(unittest.TestCase):
    def test_trace_roles(self):
        row = dict(counselor_message="agent", user_message="participant")
        self.assertEqual(
            as_dialogue(row),
            [
                dict(role="assistant", content="agent"),
                dict(role="user", content="participant"),
            ],
        )
        self.assertEqual(as_dialogue([row, row]), as_dialogue(row) * 2)

    def test_session_order_early_end_and_reset(self):
        events = [
            dict(type="user", session=1, turn=1, content="first"),
            dict(type="user", session=1, turn=2, content="next"),
            dict(type="complete", session=1, turns=2, scores=grade, rrv_profiles=0),
            dict(type="user", session=2, turn=1, content="fresh"),
            dict(type="complete", session=2, turns=1, scores=grade, rrv_profiles=0),
        ]
        ws = Socket(events)
        calls = []

        def chat(messages, **kw):
            calls.append([m["content"] for m in messages[1:]])
            return "answer", {}

        with (
            tempfile.TemporaryDirectory() as td,
            contextlib.redirect_stdout(io.StringIO()),
        ):
            run(ws, SimpleNamespace(chat=chat), 2, 3, td)
            self.assertEqual(calls, [["first"], ["first", "answer", "next"], ["fresh"]])
            self.assertEqual(
                ws.sent, [dict(profiles=2, turns=3)] + [{"reply": "answer"}] * 3
            )
            self.assertEqual(
                json.loads((Path(td) / "scores.json").read_text())["scores"], grade
            )
            self.assertFalse((Path(td) / "progress.json").exists())

    def test_private_runner_judges_aligned_history(self):
        with (
            tempfile.TemporaryDirectory() as td,
            contextlib.redirect_stdout(io.StringIO()),
        ):
            path = Path(td)
            (path / "case.json").write_text(json.dumps(dict(id="a", opening="opening")))
            args = [
                "bench",
                "--profile-dir",
                td,
                "--target-base-url",
                "https://example.com",
                "--target-model",
                "m",
                "--max-turns",
                "2",
                "--judge",
                "--output",
                str(path / "out.json"),
            ]
            with (
                patch("sys.argv", args),
                patch.object(private, "_validate_target_url", side_effect=lambda x: x),
                patch.object(private, "OpenAICompatibleClient"),
                patch.object(private, "_target_reply", side_effect=["a1", "a2"]),
                patch.object(private, "PersonaSimulator") as sim,
                patch.object(private, "Judge") as judge,
            ):
                sim.return_value.step.side_effect = [
                    dict(user_message="u2"),
                    dict(user_message="u3"),
                ]
                judge.return_value.score.return_value = {
                    "overall": 5,
                    "note": "never return",
                }
                private.main()
                seen = judge.return_value.score.call_args.args[0]
                self.assertEqual(
                    [m["content"] for m in seen], ["opening", "a1", "u2", "a2"]
                )
                self.assertNotIn("never return", (path / "out.json").read_text())

    def test_auth_and_limits(self):
        handler = server.handler(None, "a" * 32)
        for events in [
            ["wrong"],
            ["a" * 32, dict(profiles=51, turns=120)],
            ["a" * 32, dict(profiles=1, turns=0)],
        ]:
            ws = Socket(events)
            handler(ws)
            self.assertEqual(ws.closed, 1008)
            self.assertFalse(ws.sent)

    def test_private_fields_not_transmitted(self):
        def session(card, limit, reply):
            self.assertEqual(reply(1, "visible"), "hi")
            return 1, dict(grade, profile="sensitive", evidence="sensitive")

        ws = Socket(["a" * 32, dict(profiles=1, turns=1), dict(reply="hi")])
        server.handler(SimpleNamespace(cards=["sensitive"], session=session), "a" * 32)(
            ws
        )
        self.assertEqual(ws.sent[-1]["scores"], grade)
        self.assertNotIn("sensitive", json.dumps(ws.sent))

    def test_missing_rrv(self):
        self.assertEqual(server.aggregate([grade, dict(grade, RRV=80)])["RRV"], 80)
        with self.assertRaises(ValueError):
            scores(dict(grade, TES=8))
