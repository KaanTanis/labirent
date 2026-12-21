"""Aynı sınırlar. Seçimler maskesiz, geçersiz hamle turu bitirir."""

import csv
import json
from collections import Counter

import numpy as np
import torch
from iz import DIR, P, features, tests
from labirent import Yon, git
from torch import nn


@torch.inference_mode()
def run():
    torch.set_num_threads(2)
    base = Yon().eval()
    base.load_state_dict(torch.load(P / "karma.pt", weights_only=True))
    head = nn.Sequential(nn.Linear(5, 24), nn.ReLU(), nn.Linear(24, 1)).eval()
    head.load_state_dict(torch.load(DIR / "iz.pt", weights_only=True))
    with (DIR / "karsilastirma.csv").open("w") as f:
        w = csv.writer(f)
        w.writerow("boyut no en_kisa karma karma_adim iz iz_adim tekrar".split())
        for n in tests:
            items = json.loads((P / f"{n}.json").read_text())
            z = np.pad(
                np.array(
                    [
                        [[float(c == ".") for c in row] for row in a["harita"]]
                        for a in items
                    ],
                    np.float32,
                ),
                ((0, 0), (6, 6), (6, 6)),
            )
            traces = []
            parents = []
            for i, a in enumerate(items):
                p = tuple(a["konum"][0])
                r, c = a["hedef"]
                z[i, r + 6, c + 6] = 3
                parents.append({p: -1})
                traces.append(dict(konum=[p], hamle=[], son="limit", tekrar=0))
            active = list(range(len(items)))
            for step in range(40 if n == 7 else 8 * n):
                if not active:
                    break
                windows = []
                extra = []
                entries = []
                for i in active:
                    p = traces[i]["konum"][-1]
                    r, c = p
                    entries.append(parents[i][p])
                    a, b = items[i]["hedef"]
                    u, v = a - r, b - c
                    windows.append(z[i, r : r + 13, c : c + 13])
                    extra.append([[-u, v], [v, u], [u, -v], [-v, -u]])
                t = torch.from_numpy(
                    np.stack([np.rot90(windows, k, (1, 2)) for k in range(4)], 1)
                )
                e = torch.tensor(extra, dtype=torch.float32)
                l = base(torch.cat([t.flatten(2), t[:, :, 5, 6, None], e, e.abs()], 2))
                scores = 0.17 * l + head(features(t, torch.tensor(entries), l)).squeeze(
                    -1
                )
                nxt = []
                for i, d in zip(active, scores.argmax(1).tolist()):
                    a = traces[i]
                    p = a["konum"][-1]
                    q = git(p, d)
                    a["hamle"].append(d)
                    if z[i, q[0] + 6, q[1] + 6] == 0:
                        a["son"] = "duvar"
                        continue
                    a["tekrar"] += int(q in parents[i])
                    parents[i].setdefault(q, (d + 2) % 4)
                    z[i, p[0] + 6, p[1] + 6] = -1
                    a["konum"].append(q)
                    if list(q) == items[i]["hedef"]:
                        a["son"] = "cikis"
                    else:
                        nxt.append(i)
                active = nxt
            for i, (old, a) in enumerate(zip(items, traces), 1):
                w.writerow(
                    [
                        n,
                        i,
                        len(old["yol"]),
                        old["son"],
                        len(old["hamle"]),
                        a["son"],
                        len(a["hamle"]),
                        a["tekrar"],
                    ]
                )
            print(n, Counter(a["son"] for a in traces), flush=True)
            (DIR / f"{n}.json").write_text(json.dumps(traces, separators=(",", ":")))


if __name__ == "__main__":
    run()
