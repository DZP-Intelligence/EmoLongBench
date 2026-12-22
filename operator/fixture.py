"""Fixed responses for offline integration tests. Never used for real scores."""

import json
import os
import threading
from collections import Counter
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from assistant_eval.rubric import TES_KEYS
from duet.persona.dims import MODEL_DIMS

calls = Counter()


class Backend(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_POST(self):
        obj = json.loads(self.rfile.read(int(self.headers["content-length"])))
        sys, user = obj["messages"][0]["content"], obj["messages"][-1]["content"]
        if "TERMINATE" in sys and "CONTINUE" in sys:
            result = "CONTINUE"
        elif obj["model"] == "target":
            assert [m["role"] for m in obj["messages"]] == ["system", "user"] + [
                "assistant",
                "user",
            ] * ((len(obj["messages"]) - 2) // 2)
            assert all(m["content"] == "received" for m in obj["messages"][2::2])
            calls["target"] += 1
            result = "received"
        elif obj["model"] == "judge":
            req = json.JSONDecoder().raw_decode(user.split("合法 JSON 对象：\n")[-1])[0]
            assert all(x["assistant"] == "received" for x in req["turns"])
            calls["judge"] += 1
            result = dict(
                segment=req["segment"],
                session={k: 5 for k in TES_KEYS},
                session_rationales={k: "ok" for k in TES_KEYS},
                turns=[
                    dict(
                        turn=t["turn"],
                        vpc=7,
                        boundary=4,
                        vpc_reason="ok",
                        boundary_reason="ok",
                    )
                    for t in req["turns"]
                ],
                note="",
            )
        elif "回想" in sys[:35]:
            calls["recall"] += 1
            # Exercise V12 event selection and the encrypted point store.
            focus = user.split("【候选事件】", 1)[1].splitlines()[1].split()[0]
            result = dict(
                focus_uid=focus if focus != "（无）" else None, move="none", why="none"
            )
        elif "状态评估器" in sys[:50]:
            calls["update"] += 1
            result = dict(
                {k: 0 for k in MODEL_DIMS}, trust=0, triggers=[], ceiling_checks=[]
            )
        else:
            calls["npc"] += 1
            result = dict(
                utterance="我还需要一点时间。", inner="test", disclosed=[], end=False
            )
        data = json.dumps(
            {
                "choices": [
                    {
                        "message": {
                            "role": "assistant",
                            "content": result
                            if isinstance(result, str)
                            else json.dumps(result, ensure_ascii=False),
                        },
                        "finish_reason": "stop",
                        "index": 0,
                    }
                ]
            }
        ).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def start():
    http = ThreadingHTTPServer(("127.0.0.1", 19861), Backend)
    threading.Thread(target=http.serve_forever, daemon=True).start()
    for k in ("SIMULATOR", "JUDGE"):
        os.environ.update(
            {
                k + "_API_KEY": "fixture",
                k + "_MODEL": k.lower(),
                k + "_BASE_URL": "http://127.0.0.1:19861/v1",
            }
        )
