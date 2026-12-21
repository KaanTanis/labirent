"""Yeniden eğitim yok. Girdi sadece merkezin 6 kare çevresi ve hedef farkları."""

import csv
import hashlib
import json
import random

import numpy as np
import torch
from labirent import K, cozum, durum, git
from sina import yukle

OUT = K.parent / "buyuk"


def haritalar(n):
    rng = random.Random(17000 + n)
    cells = [(r, c) for r in range(n) for c in range(n)]
    seen = set()
    while len(seen) < 1000:
        m = frozenset(
            rng.sample(
                cells, rng.randint(round(29 * n * n / 49), round(38 * n * n / 49))
            )
        )
        s, g = rng.sample(sorted(m), 2)
        yol = cozum(m, s, g)
        if len(yol) < n - 1 or m in seen:
            continue
        seen.add(m)
        yield dict(
            harita=[
                "".join("." if (r, c) in m else "#" for c in range(n)) for r in range(n)
            ],
            hedef=g,
            konum=[s],
            hamle=[],
            yol=yol,
            son="limit",
        )


@torch.inference_mode()
def test(net, n, items):
    limit = 40 if n == 7 else 8 * n
    z = np.pad(
        np.array(
            [[[float(c == ".") for c in row] for row in a["harita"]] for a in items],
            np.float32,
        ),
        ((0, 0), (6, 6), (6, 6)),
    )
    for i, a in enumerate(items):
        r, c = a["hedef"]
        z[i, r + 6, c + 6] = 3
    active = list(range(len(items)))
    for step in range(limit):
        if not active:
            break
        windows = []
        extra = []
        for i in active:
            a = items[i]
            r, c = a["konum"][-1]
            u, v = a["hedef"][0] - r, a["hedef"][1] - c
            windows.append(z[i, r : r + 13, c : c + 13])
            extra.append([[-u, v], [v, u], [u, -v], [-v, -u]])
        t = np.stack([np.rot90(windows, k, (1, 2)) for k in range(4)], 1)
        e = np.array(extra, np.float32)
        x = np.concatenate(
            [t.reshape(len(active), 4, 169), t[:, :, 5, 6, None], e, abs(e)], 2
        )
        if n == 7 and step == 0:
            for j, a in enumerate(items):
                m = {
                    (r, c)
                    for r, row in enumerate(a["harita"])
                    for c, k in enumerate(row)
                    if k == "."
                }
                assert np.array_equal(x[j], durum(m, a["konum"][0], a["hedef"], set()))
        choices = net(torch.from_numpy(x)).argmax(1).tolist()
        new = []
        for i, d in zip(active, choices):
            a = items[i]
            p = a["konum"][-1]
            q = git(p, d)
            a["hamle"].append(d)
            if z[i, q[0] + 6, q[1] + 6] == 0:
                a["son"] = "duvar"
                continue
            z[i, p[0] + 6, p[1] + 6] = -1
            a["konum"].append(q)
            if q == a["hedef"]:
                a["son"] = "cikis"
            else:
                new.append(i)
        active = new
    return limit


if __name__ == "__main__":
    torch.set_num_threads(2)
    sha = hashlib.sha256((K / "yon-3000.pt").read_bytes()).hexdigest()
    assert sha == "818bfaa1a5dde686db4983a1d63795206716216801aa7bf192f4ea1cf19af54a"
    net = yukle(3000)
    OUT.mkdir(exist_ok=True)
    with (OUT / "ozet.csv").open("w") as f:
        w = csv.writer(f)
        w.writerow(
            "boyut adet sinir cikis en_kisa duvar limit ilk40 baslangicta_hedef_disarida disaridan_cikis".split()
        )
        for n in (7, 15, 21, 31):
            items = list(haritalar(n))
            lim = test(net, n, items)
            row = [n, len(items), lim] + [0] * 7
            for a in items:
                ok = a["son"] == "cikis"
                dis = max(abs(i - j) for i, j in zip(a["konum"][0], a["hedef"])) > 6
                row[3] += ok
                row[4] += ok and len(a["hamle"]) == len(a["yol"])
                row[5] += a["son"] == "duvar"
                row[6] += a["son"] == "limit"
                row[7] += ok and len(a["hamle"]) <= 40
                row[8] += dis
                row[9] += dis and ok
            assert sum(row[i] for i in (3, 5, 6)) == 1000
            print(row, flush=True)
            w.writerow(row)
            (OUT / f"{n}.json").write_text(json.dumps(items, separators=(",", ":")))
