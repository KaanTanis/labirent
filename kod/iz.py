"""Karma ağırlıkları dondurulur. Ek puan katmanı hatalı keşif örnekleriyle öğrenir."""

import json
import random
from collections import deque

import numpy as np
import torch
from karma import OUT, P, sizes, tests
from labirent import Yon, git
from torch import nn

DIR = P.parent / "iz"


def examples(n):
    rng = random.Random(97000 + n)
    exclude = set()
    if n in tests:
        exclude.update(
            tuple(a["harita"]) for a in json.loads((OUT / f"{n}.json").read_text())
        )
    cells = [(i, j) for i in range(n) for j in range(n)]
    count = 0
    while count < 400:
        m = set(
            rng.sample(
                cells, rng.randint(round(29 * n * n / 49), round(38 * n * n / 49))
            )
        )
        s, g = rng.sample(sorted(m), 2)
        dist = {g: 0}
        queue = deque([g])
        while queue:
            p = queue.popleft()
            for d in range(4):
                q = git(p, d)
                if q in m and q not in dist:
                    queue.append(q)
                    dist[q] = dist[p] + 1
        if dist.get(s, 0) < n - 1:
            continue
        key = tuple(
            "".join("." if (a, b) in m else "#" for b in range(n)) for a in range(n)
        )
        if key in exclude:
            continue
        exclude.add(key)
        count += 1
        z = np.zeros((n + 12, n + 12), np.int8)
        for a, b in m:
            z[a + 6, b + 6] = 1
        z[g[0] + 6, g[1] + 6] = 3
        parent = {s: -1}
        p = s
        for _ in range(n * 6):
            if p == g:
                break
            opts = [d for d in range(4) if git(p, d) in m and git(p, d) not in parent]
            if opts:
                rng.shuffle(opts)
                target = min(opts, key=lambda d: dist[git(p, d)])
            else:
                target = parent[p]
                if target < 0:
                    break
            a, b = p
            yield (
                z[a : a + 13, b : b + 13].copy(),
                (g[0] - a, g[1] - b),
                parent[p],
                target,
                not opts,
            )
            d = rng.choice(opts) if opts and rng.random() < 0.33 else target
            z[a + 6, b + 6] = -1
            p = git(p, d)
            parent.setdefault(p, (d + 2) % 4)


def features(t, entry, logits):
    front = t[:, :, 5, 6]
    return torch.stack(
        [
            front == 0,
            front == -1,
            front == 1,
            front == 3,
            entry[:, None] == torch.arange(4),
        ],
        -1,
    ).float()


def train():
    torch.set_num_threads(2)
    torch.manual_seed(314)
    torch.use_deterministic_algorithms(True)
    base = Yon()
    base.load_state_dict(torch.load(P / "karma.pt", weights_only=True))
    base.eval()
    head = nn.Sequential(nn.Linear(5, 24), nn.ReLU(), nn.Linear(24, 1))
    opt = torch.optim.AdamW(head.parameters(), lr=0.012)
    feats = []
    logits = []
    labels = []
    info = {}
    for n in sizes:
        z, e, entry, target, back = zip(*examples(n))
        info[n] = [len(z), sum(back)]
        print(n, info[n], flush=True)
        Z = torch.tensor(np.stack(z), dtype=torch.float32)
        E = torch.tensor(e, dtype=torch.float32)
        labels.append(torch.tensor(target))
        with torch.no_grad():
            for j in range(0, len(z), 512):
                sl = slice(j, j + 512)
                t = torch.stack([Z[sl].rot90(k, (1, 2)) for k in range(4)], 1)
                u, v = E[sl].T
                ex = torch.stack([-u, v, v, u, u, -v, -v, -u], 1).reshape(-1, 4, 2)
                x = torch.cat([t.flatten(2), t[:, :, 5, 6, None], ex, ex.abs()], 2)
                l = base(x)
                logits.append(l)
                feats.append(features(t, torch.tensor(entry[sl]), l))
    X, L, Y = map(torch.cat, [feats, logits, labels])
    for i in range(4000):
        idx = torch.randint(len(Y), (256,))
        scores = L[idx] * 0.17 + head(X[idx]).squeeze(-1)
        loss = nn.functional.cross_entropy(scores, Y[idx])
        opt.zero_grad()
        loss.backward()
        opt.step()
    DIR.mkdir(exist_ok=True)
    torch.save(head.state_dict(), DIR / "iz.pt")
    (DIR / "egitim.json").write_text(json.dumps(info, indent=2))


if __name__ == "__main__":
    train()
