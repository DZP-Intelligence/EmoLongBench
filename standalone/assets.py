"""File-like, per-session memory store for the V12 simulator."""

from pathlib import Path
import json
import zlib
from _vault import unseal


class MemoryFile:
    def __init__(self, files, path):
        self.files, self.path = files, path

    def __truediv__(self, part):
        return MemoryFile(self.files, self.path + "/" + str(part))

    @property
    def parent(self):
        return MemoryFile(self.files, self.path.rsplit("/", 1)[0])

    def mkdir(self, **kwargs):
        pass

    def exists(self):
        return self.path in self.files

    def read_text(self, encoding="utf-8"):
        return self.files[self.path]

    def read_bytes(self):
        return self.read_text().encode()

    def write_text(self, value, encoding="utf-8"):
        if not self.path.startswith("points/"):
            raise PermissionError
        self.files[self.path] = value


def load_case(index):
    label = f"ELB1-{index:02}"
    b = (Path("/app/sealed") / (label + ".bin")).read_bytes()
    card, files = json.loads(zlib.decompress(unseal(b[:12], b[12:], label.encode())))
    return card, {
        k + "_dir": MemoryFile(files, k) for k in ("cards", "graphs", "hand", "points")
    }


def load_encoder():
    from tokenizers import Tokenizer
    import numpy as np
    import onnxruntime as ort

    tok = Tokenizer.from_file("/app/model/tokenizer.json")
    tok.enable_truncation(max_length=128)
    tok.enable_padding(pad_id=tok.token_to_id("<pad>"), pad_token="<pad>")
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 1
    opts.inter_op_num_threads = 1
    net = ort.InferenceSession(
        "/app/model/encoder.onnx", sess_options=opts, providers=["CPUExecutionProvider"]
    )

    def encode(texts):
        batches = []
        for i in range(0, len(texts), 32):
            tokens = tok.encode_batch(texts[i : i + 32])
            ids = np.array([x.ids for x in tokens], dtype=np.int64)
            mask = np.array([x.attention_mask for x in tokens], dtype=np.int64)
            batches.append(net.run(None, dict(ids=ids, mask=mask))[0])
        return np.concatenate(batches)

    return encode
