from pathlib import Path
import shutil, sys, torch
from transformers import AutoModel, AutoTokenizer
import onnxruntime as ort


class Encoder(torch.nn.Module):
    def __init__(self, path):
        super().__init__()
        self.model = AutoModel.from_pretrained(
            path, local_files_only=True, attn_implementation="eager"
        )

    def forward(self, ids, mask):
        h = self.model(input_ids=ids, attention_mask=mask).last_hidden_state
        m = mask.unsqueeze(-1)
        return torch.nn.functional.normalize((h * m).sum(1) / m.sum(1).clamp(min=1))


src, dest = map(Path, sys.argv[1:])
dest.mkdir(exist_ok=True)
shutil.copyfile(src / "tokenizer.json", dest / "tokenizer.json")
model = Encoder(src).eval()
tok = AutoTokenizer.from_pretrained(src, local_files_only=True)


def prepare(text):
    x = tok(text, padding=True, truncation=True, max_length=128, return_tensors="pt")
    return x.input_ids, x.attention_mask


with torch.no_grad():
    torch.onnx.export(
        model,
        prepare(["心情测试", "testing"]),
        str(dest / "encoder.onnx"),
        opset_version=17,
        dynamo=False,
        input_names=["ids", "mask"],
        output_names=["vectors"],
        dynamic_axes={
            "ids": {0: "batch", 1: "seq"},
            "mask": {0: "batch", 1: "seq"},
            "vectors": {0: "batch"},
        },
    )
    net = ort.InferenceSession(
        str(dest / "encoder.onnx"), providers=["CPUExecutionProvider"]
    )
    for text in [
        ["晴天", "今天天气很好。", "a small test"],
        ["hello"],
        ["长文本" * 60, "test"],
    ]:
        i, m = prepare(text)
        diff = abs(
            net.run(None, dict(ids=i.numpy(), mask=m.numpy()))[0] - model(i, m).numpy()
        ).max()
        print("encoder export max error", diff)
        assert diff < 1e-5
