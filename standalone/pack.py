"""Maintainer-only build. Run outside Docker, reading the frozen research files."""

import hashlib
import json
from pathlib import Path
import secrets
import subprocess
import sysconfig
import zlib
from cryptography.hazmat.primitives.ciphers.aead import AESGCM


def pack(root, dest):
    cards = sorted(root.glob("pc_*.json"))
    if len(cards) != 50:
        raise ValueError("Expected 50 cards")
    dest.mkdir(mode=0o700)
    key = AESGCM.generate_key(bit_length=256)
    aes = AESGCM(key)
    # Feed generated key material via stdin. No key in argv, logs, source, or separate file.
    source = (
        "#define BUNDLE_KEY "
        + ",".join(str(b) for b in key)
        + "\n"
        + Path(__file__).with_name("vault.c").read_text()
    )
    subprocess.run(
        [
            "cc",
            "-x",
            "c",
            "-",
            "-O2",
            "-fPIC",
            "-shared",
            "-s",
            "-I" + sysconfig.get_path("include"),
            "-o",
            str(dest / "_vault.abi3.so"),
        ],
        input=source.encode(),
        check=True,
    )
    base = root / "demo_v2_data"
    for index, card in enumerate(cards):
        graph = base / "event_graphs/static_sim50_full" / card.name
        persona = base / "points_demo/v05/persona" / card.name
        points = sorted((base / "points_demo/v05/points" / card.stem).glob("*.json"))
        if (
            not points
            or json.loads(graph.read_bytes())["card_sha256"]
            != hashlib.sha256(card.read_bytes()).hexdigest()
        ):
            raise ValueError("Missing points or stale graph")
        files = {
            "cards/" + card.name: card,
            "graphs/" + card.name: graph,
            "hand/" + card.name: persona,
        }
        files.update({"points/" + card.stem + "/" + f.name: f for f in points})
        data = {name: p.read_bytes().decode("utf-8") for name, p in files.items()}
        for v in data.values():
            json.loads(v)
        raw = json.dumps(
            [card.stem, data], ensure_ascii=False, separators=(",", ":")
        ).encode()
        label = f"ELB1-{index:02}"
        nonce = secrets.token_bytes(12)
        encrypted = aes.encrypt(nonce, zlib.compress(raw, 9), label.encode())
        if aes.decrypt(nonce, encrypted, label.encode()) != zlib.compress(raw, 9):
            raise RuntimeError("Verification failed")
        (dest / (label + ".bin")).write_bytes(nonce + encrypted)
    print("Sealed 50 profiles and associated assets.")
