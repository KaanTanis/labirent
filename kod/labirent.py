"""Yönleri karşılaştıran küçük Transformer. Koordinatlar (satır,sütun), sıfır tabanlı."""

import json
import random
import time
from collections import deque
from pathlib import Path

import numpy as np
import torch
from torch import nn

K = Path(__file__).resolve().parents[1] / "kanit/labirent"
N = 7
D = [(-1, 0), (0, 1), (1, 0), (0, -1)]


def git(p, i):
    a, b = D[i]
    return (p[0] + a, p[1] + b)


def cozum(m, s, g):
    kuyruk = deque([(s, [])])
    iz = {s}
    while kuyruk:
        p, yol = kuyruk.popleft()
        if p == g:
            return yol
        for i in range(4):
            q = git(p, i)
            if q in m and q not in iz:
                iz.add(q)
                kuyruk.append((q, yol + [i]))
    return []


def uret(seed, n, yasak):
    r = random.Random(seed)
    h = [(a, b) for a in range(N) for b in range(N)]
    while n:
        m = frozenset(r.sample(h, r.randint(29, 38)))
        if m in yasak:
            continue
        s, g = r.sample(sorted(m), 2)
        yol = cozum(m, s, g)
        if len(yol) < 6:
            continue
        yasak.add(m)
        yield m, s, g, yol
        n -= 1


def durum(m, p, g, iz):
    # Dört bakışta da aday yön yukarı. Tüm harita ve rotanın izi.
    z = np.zeros((13, 13), np.float32)
    a, b = p
    for x, y in m:
        z[x - a + 6, y - b + 6] = 1
    for x, y in iz:
        z[x - a + 6, y - b + 6] = -1
    x, y = g
    z[x - a + 6, y - b + 6] = 3
    u, v = x - a, y - b
    ek = np.array([[-u, v], [v, u], [u, -v], [-v, -u]], np.float32)
    t = np.stack([np.rot90(z, i) for i in range(4)])
    return np.column_stack((t.reshape(4, -1), t[:, 5, 6], ek, np.abs(ek)))


class Yon(nn.Module):
    def __init__(self):
        super().__init__()
        self.giris = nn.Linear(174, 48)
        self.blok = nn.TransformerEncoderLayer(48, 4, 96, dropout=0, batch_first=True)
        self.puan = nn.Linear(48, 1)

    def forward(self, x):
        h = self.giris(x)
        return self.puan(self.blok(h)).squeeze(-1)


def veri(ornekler):
    xs, ys = [], []
    for m, p, g, yol in ornekler:
        iz = set()
        for i in yol:
            xs.append(durum(m, p, g, iz))
            ys.append(i)
            iz.add(p)
            p = git(p, i)
    return torch.tensor(np.array(xs)), torch.tensor(ys)


def egit():
    torch.manual_seed(31)
    torch.set_num_threads(2)
    torch.use_deterministic_algorithms(True)
    K.mkdir(parents=True, exist_ok=True)
    yasak = set()
    X, Y = veri(uret(101, 12000, yasak))
    A, B = veri(uret(102, 300, yasak))
    model = Yon()
    opt = torch.optim.AdamW(model.parameters(), lr=0.002)
    rapor = {
        "parametre": sum(p.numel() for p in model.parameters()),
        "adim_ornegi": len(Y),
        "iz": {},
    }
    bas = time.monotonic()
    for adim in range(3001):
        if adim in [0, 10, 100, 500, 1000, 2000, 3000]:
            with torch.no_grad():
                skor = model(A)
                rapor["iz"][adim] = [
                    float(nn.functional.cross_entropy(skor, B)),
                    int((skor.argmax(1) == B).sum()),
                    len(B),
                ]
            print(adim, rapor["iz"][adim], time.monotonic() - bas, flush=True)
            torch.save(model.state_dict(), K / f"yon-{adim}.pt")
        if adim == 3000:
            break
        ix = torch.randint(len(Y), (128,))
        kayip = nn.functional.cross_entropy(model(X[ix]), Y[ix])
        opt.zero_grad()
        kayip.backward()
        opt.step()
    rapor["saniye"] = time.monotonic() - bas
    (K / "egitim.json").write_text(json.dumps(rapor, indent=2))


if __name__ == "__main__":
    egit()
