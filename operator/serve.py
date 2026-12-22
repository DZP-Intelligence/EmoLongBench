"""Private evaluator. Serve on loopback behind a TLS WebSocket reverse proxy."""

import hmac
import json
import os
import secrets
import threading
from statistics import mean

from websockets.sync.server import serve

from emolongbench.benchmark import scores


def aggregate(rows):
    result = {}
    for key in rows[0]:
        values = [row[key] for row in rows if row[key] is not None]
        result[key] = round(mean(values), 6) if values else None
    return result


def handler(engine, token):
    if len(token) < 32 or not token.isascii():
        raise ValueError("Set a long, random EVALUATOR_TOKEN")
    busy = threading.Lock()

    def evaluate(ws):
        try:
            if ws.request.path != "/v1/benchmark" or not hmac.compare_digest(
                token, ws.recv(timeout=10)
            ):
                ws.close(1008, "Access denied")
                return
            req = json.loads(ws.recv(timeout=10))
            count, horizon = req["profiles"], req["turns"]
            if (
                set(req) != {"profiles", "turns"}
                or type(count) != int
                or type(horizon) != int
                or not 1 <= count <= 50
                or not 1 <= horizon <= 120
            ):
                ws.close(1008, "Invalid limits")
                return
            if not busy.acquire(blocking=False):
                ws.send('{"type":"error"}')
                return
            try:
                results = []
                for i, card in enumerate(
                    secrets.SystemRandom().sample(engine.cards, count), 1
                ):

                    def reply(number, message, session=i):
                        ws.send(
                            json.dumps(
                                dict(
                                    type="user",
                                    session=session,
                                    turn=number,
                                    content=message,
                                ),
                                ensure_ascii=False,
                            )
                        )
                        obj = json.loads(ws.recv(timeout=480))
                        value = obj["reply"]
                        if (
                            set(obj) != {"reply"}
                            or not isinstance(value, str)
                            or not value.strip()
                            or len(value) > 16000
                        ):
                            raise ValueError("Invalid response")
                        return value.strip()

                    n, grade = engine.session(card, horizon, reply)
                    results.append(scores(grade))
                    ws.send(
                        json.dumps(
                            dict(
                                type="complete",
                                session=i,
                                turns=n,
                                scores=aggregate(results),
                                rrv_profiles=sum(x["RRV"] is not None for x in results),
                            ),
                            allow_nan=False,
                        )
                    )
            finally:
                busy.release()
        except Exception as exc:
            # Model errors can contain private prompts or transcripts.
            print("Evaluation stopped:", type(exc).__name__, flush=True)
            ws.close(1011, "Evaluation stopped")

    return evaluate


if __name__ == "__main__":
    if os.getenv("LOCAL_FIXTURE") == "1":
        from fixture import start

        start()
    from engine import Engine, model
    from eval_memory_focus import load_embedder

    engine = Engine(model("SIMULATOR"), model("JUDGE"), load_embedder())
    with serve(
        handler(engine, os.environ["EVALUATOR_TOKEN"]),
        "127.0.0.1",
        int(os.getenv("EVALUATOR_PORT", "8765")),
        origins=[None],
        max_size=131072,
        compression=None,
        close_timeout=5,
    ) as server:
        print("Evaluator listening on loopback", flush=True)
        server.serve_forever()
