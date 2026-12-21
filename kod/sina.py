"""Sınavda her model kendi kararlarının sonucunu görür. Çözüm sadece hakemde."""

import csv
import json
from collections import Counter

import numpy as np
import torch
from labirent import K, N, Yon, cozum, durum, git, uret


def elle():
    satir = [
        "...#...",
        ".###.#.",
        ".....#.",
        "##.###.",
        "...#...",
        ".#.#.##",
        ".#...#.",
    ]
    m = frozenset(
        (a, b) for a, row in enumerate(satir) for b, c in enumerate(row) if c == "."
    )
    s, g = (6, 0), (0, 6)
    return m, s, g, cozum(m, s, g)


def mes(p, g):
    return abs(p[0] - g[0]) + abs(p[1] - g[1])


def sinavlar():
    disla = set()
    for seed, n in [(101, 12000), (102, 300)]:
        list(uret(seed, n, disla))
    ana = list(uret(103, 1000, disla))
    cift = []
    for m, s, g, yol in uret(104, 3000, disla):
        p = s
        for i in yol[:-1]:
            p = git(p, i)
            yeni = m - {p}
            y = cozum(yeni, s, g)
            if yeni not in disla and len(y) > len(yol):
                disla.add(yeni)
                cift.append(((m, s, g, yol), (yeni, s, g, y)))
                break
        if len(cift) == 240:
            break
    assert len(cift) == 240
    ters = []
    for m, s, g, yol in uret(105, 10000, disla):
        # Yaklaşan açık hamle var ama hiçbir en kısa rota öyle başlamıyor.
        yakin = [
            git(s, i)
            for i in range(4)
            if git(s, i) in m and mes(git(s, i), g) < mes(s, g)
        ]
        if yakin and all(len(cozum(m, q, g)) + 1 > len(yol) for q in yakin):
            ters.append((m, s, g, yol))
        if len(ters) == 100:
            break
    assert len(ters) == 100 and elle()[0] not in disla and elle()[3]
    return dict(
        ana=ana,
        once=[a for a, b in cift],
        duvar=[b for a, b in cift],
        ters=ters,
        elle=[elle()],
    )


def yukle(adim):
    net = Yon()
    net.load_state_dict(
        torch.load(K / f"yon-{adim}.pt", map_location="cpu", weights_only=True)
    )
    return net.eval()


@torch.no_grad()
def oyna(net, ornekler):
    # Her haritada en çok 40 karar. Duvar denemesinde tur biter.
    oyun = []
    for m, s, g, yol in ornekler:
        oyun.append(
            dict(
                harita=[
                    "".join("." if (a, b) in m else "#" for b in range(N))
                    for a in range(N)
                ],
                yol=yol,
                hedef=g,
                konum=[s],
                hamle=[],
                puan=[],
                son="limit",
            )
        )
    aktif = list(range(len(oyun)))
    for _ in range(40):
        if not aktif:
            break
        X = []
        for j in aktif:
            h = oyun[j]["konum"]
            X.append(durum(ornekler[j][0], h[-1], oyun[j]["hedef"], set(h[:-1])))
        if net is not None:
            P = net(torch.from_numpy(np.stack(X))).softmax(-1).tolist()
        devam = []
        for k, j in enumerate(aktif):
            o = oyun[j]
            p = o["konum"][-1]
            m = ornekler[j][0]
            if net is None:
                # Basit karşılaştırma: açık, gezilmemiş, hedefe yakın komşu.
                i = min(
                    range(4),
                    key=lambda d: (
                        git(p, d) not in m,
                        git(p, d) in o["konum"],
                        mes(git(p, d), o["hedef"]),
                    ),
                )
            else:
                i = int(np.argmax(P[k]))
                o["puan"].append([round(x, 7) for x in P[k]])
            q = git(p, i)
            o["hamle"].append(i)
            if q not in m:
                o["son"] = "duvar"
                continue
            o["konum"].append(q)
            if q == o["hedef"]:
                o["son"] = "cikis"
            else:
                devam.append(j)
        aktif = devam
    return oyun


def sinav():
    torch.set_num_threads(2)
    gruplar = sinavlar()
    ozet = {}
    with (K / "sayac.csv").open("w", newline="") as f:
        w = csv.writer(f)
        w.writerow(
            ["grup", "model", "no", "son", "hamle", "en_kisa", "basarili", "basarisiz"]
        )
        for adim in [0, 10, 100, 500, 1000, 2000, "kural", 3000]:
            net = None if adim == "kural" else yukle(adim)
            for grup, ornekler in gruplar.items():
                if grup != "ana" and adim not in [3000, "kural"]:
                    continue
                ad = f"{grup}-{adim}"
                oyun = oyna(net, ornekler)
                (K / f"{ad}.json").write_text(json.dumps(oyun, separators=(",", ":")))
                say = Counter(o["son"] for o in oyun)
                say["en_kisa"] = sum(
                    o["son"] == "cikis" and len(o["hamle"]) == len(o["yol"])
                    for o in oyun
                )
                ozet[ad] = dict(say)
                print(ad, dict(say), flush=True)
                iyi = 0
                for no, o in enumerate(oyun, 1):
                    iyi += o["son"] == "cikis"
                    w.writerow(
                        [
                            grup,
                            adim,
                            no,
                            o["son"],
                            len(o["hamle"]),
                            len(o["yol"]),
                            iyi,
                            no - iyi,
                        ]
                    )
    (K / "ozet.json").write_text(json.dumps(ozet, indent=2))


if __name__ == "__main__":
    sinav()
