"""Yeni Transformer. Sabit sınav haritaları eğitimden çıkarılır."""

import json
import random

import numpy as np
import torch
from buyuk import OUT, test
from labirent import Yon, cozum, git
from torch import nn

P = OUT.parent / "karma"
sizes = [7, 11, 15, 21, 25, 31]
tests = [7, 15, 21, 31]


def data(n):
    rng = random.Random(61000 + n)
    used = (
        {tuple(d["harita"]) for d in json.loads((OUT / f"{n}.json").read_text())}
        if n in tests
        else set()
    )
    cells = [(r, c) for r in range(n) for c in range(n)]
    count = 0
    while count < 2000:
        m = set(
            rng.sample(
                cells, rng.randint(round(29 * n * n / 49), round(38 * n * n / 49))
            )
        )
        p, g = rng.sample(sorted(m), 2)
        yol = cozum(m, p, g)
        if len(yol) < n - 1:
            continue
        key = tuple(
            "".join("." if (a, b) in m else "#" for b in range(n)) for a in range(n)
        )
        if key in used:
            continue
        used.add(key)
        count += 1
        z = np.zeros((n + 12, n + 12), np.int8)
        for a, b in m:
            z[a + 6, b + 6] = 1
        z[g[0] + 6, g[1] + 6] = 3
        for d in yol:
            a, b = p
            yield z[a : a + 13, b : b + 13].copy(), (g[0] - a, g[1] - b), d
            z[a + 6, b + 6] = -1
            p = git(p, d)


def train():
    torch.manual_seed(177)
    torch.use_deterministic_algorithms(True)
    net = Yon()
    opt = torch.optim.AdamW(net.parameters(), lr=0.002)
    rows = []
    info = {}
    for n in sizes:
        a = len(rows)
        rows.extend(data(n))
        info[n] = len(rows) - a
        print(n, info[n], flush=True)
    z, e, d = zip(*rows)
    Z = torch.from_numpy(np.stack(z))
    E = torch.tensor(e, dtype=torch.float32)
    Y = torch.tensor(d)
    del z, e, d, rows
    X = torch.empty(len(Y), 4, 174, dtype=torch.int8)
    for j in range(0, len(Y), 4096):
        sl = slice(j, j + 4096)
        t = torch.stack([Z[sl].rot90(k, (1, 2)) for k in range(4)], 1)
        u, v = E[sl].T
        ex = torch.stack([-u, v, v, u, u, -v, -v, -u], 1).reshape(-1, 4, 2)
        X[sl] = torch.cat([t.flatten(2), t[:, :, 5, 6, None], ex, ex.abs()], 2)
    for i in range(9000):
        if i == 7000:
            opt.param_groups[0]["lr"] = 0.0006
        ix = torch.randint(len(Y), (192,))
        loss = nn.functional.cross_entropy(net(X[ix].float()), Y[ix])
        opt.zero_grad()
        loss.backward()
        opt.step()
        if i % 2000 == 0:
            print(i, loss.item(), flush=True)
    torch.save(net.state_dict(), P / "karma.pt")
    (P / "egitim.json").write_text(
        json.dumps(
            dict(hamle=info, tohum=177, adim=9000, grup=192, adet=2000), indent=2
        )
    )
    return net.eval()


if __name__ == "__main__":
    P.mkdir(exist_ok=True)
    torch.set_num_threads(2)
    net = train()
    for n in tests:
        items = json.loads((OUT / f"{n}.json").read_text())
        for a in items:
            a.update(
                konum=[tuple(a["konum"][0])],
                hamle=[],
                son="limit",
                hedef=tuple(a["hedef"]),
            )
        test(net, n, items)
        print(n, sum(a["son"] == "cikis" for a in items), flush=True)
        (P / f"{n}.json").write_text(json.dumps(items, separators=(",", ":")))
