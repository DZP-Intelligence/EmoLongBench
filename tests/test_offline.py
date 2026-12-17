import json
import tempfile
import unittest
from pathlib import Path
from math import isclose

from emolongbench.metrics import summarize_trace
from emolongbench.state import UserState
from emolongbench.client import parse_json_object


class OfflineTests(unittest.TestCase):
    def test_state_is_bounded(self):
        state = UserState()
        state.apply_delta({"trust": 9, "resistance": -9})
        self.assertEqual(state.values["trust"], 0.35)
        self.assertTrue(isclose(state.values["resistance"], 0.45))

    def test_json_parser_accepts_fence(self):
        self.assertEqual(parse_json_object("```json\n{\"x\": 1}\n```"), {"x": 1})

    def test_metrics(self):
        turns = [{"turn": 1, "user_message": "hi", "decision": {"disclosure_level": "partial"}, "state": {}, "validation": {"pass": True}}]
        self.assertEqual(summarize_trace(turns)["turns"], 1)


if __name__ == "__main__":
    unittest.main()

