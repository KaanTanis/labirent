"""Kaydedilmiş ağırlıkları tek çevrimdışı sayfada paketle."""

import argparse
import base64
import json
from pathlib import Path

import torch

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--check", action="store_true", help="Paketleri yazmadan doğrula")
args = parser.parse_args()
src = Path(__file__).resolve().parent
root = src.parents[1]
data = root / "kanit/labirent"
weights = {}
for step in (0, 10, 100, 500, 1000, 2000, 3000, "karma"):
    state = torch.load(
        data.parent / "karma/karma.pt" if step == "karma" else data / f"yon-{step}.pt",
        map_location="cpu",
        weights_only=True,
    )
    weights[step] = {
        k: base64.b64encode(v.numpy().astype("<f4").tobytes()).decode()
        for k, v in state.items()
    }
head = torch.load(data.parent / "iz/iz.pt", map_location="cpu", weights_only=True)
weights["iz"] = {
    "iz." + k: base64.b64encode(v.numpy().astype("<f4").tobytes()).decode()
    for k, v in head.items()
}
examples = []
for group, i in [("once", 7), ("duvar", 7), ("ters", 1), ("elle", 1), ("duvar", 66)]:
    d = json.loads((data / f"{group}-3000.json").read_text())[i - 1]
    rows = list("".join(d["harita"]))
    for (a, b), c in [(d["konum"][0], "S"), (d["hedef"], "G")]:
        rows[a * 7 + b] = c
    examples.append("".join(rows))
for n, i in [(15, 1), (15, 2), (21, 1), (31, 1), (15, 53)]:
    d = json.loads((data.parent / "buyuk" / f"{n}.json").read_text())[i - 1]
    rows = list("".join(d["harita"]))
    for (a, b), c in [(d["konum"][0], "S"), (d["hedef"], "G")]:
        rows[a * n + b] = c
    examples.append("".join(rows))


def output(path, content):
    if args.check:
        if path.read_bytes() != content.encode():
            raise SystemExit(f"Güncel değil: {path.name}")
    else:
        path.write_text(content, encoding="utf-8")


payload = json.dumps(weights)
output(src / "agirliklar.json", payload)
coefficients = json.loads((data.parent / "rota/agirlik.json").read_text())["coef"]
code = "\n".join(
    [
        f"const labirentWeights={payload};",
        f"const labirentCoefficients={json.dumps(coefficients)};",
        *(
            src.joinpath(name).read_text()
            for name in ("rota.js", "model.js", "panel.js")
        ),
    ]
)
html = (src / "sayfa.html").read_text().replace("/*KOD*/", code)
output(root / "Labirent.html", html.replace("__MAPS__", json.dumps(examples)))
