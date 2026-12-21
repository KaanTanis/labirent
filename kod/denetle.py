"""Bağımsız uzaklık tablosu, hamle, sayaç, bölme ve duvar testi."""

import csv
import json
from collections import Counter

import torch
from sina import K, git, oyna, sinavlar, yukle

torch.set_num_threads(2)
g = sinavlar()


def uzak(m, s, t):
    dalga = {s}
    gor = set()
    for i in range(50):
        if t in dalga:
            return i
        gor.update(dalga)
        dalga = {git(p, d) for p in dalga for d in range(4)} & m - gor
    raise AssertionError


for a, b in zip(g["once"], g["duvar"]):
    assert (
        len(a[0] - b[0]) == 1
        and b[0] < a[0]
        and a[1:3] == b[1:3]
        and len(a[3]) < len(b[3])
    )
sayac = list(csv.reader(open(K / "sayac.csv")))[1:]
j = 0
for ad, s in json.loads((K / "ozet.json").read_text()).items():
    grup, model = ad.split("-")
    oyun = json.loads((K / (ad + ".json")).read_text())
    assert len(oyun) == len(g[grup])
    say = Counter()
    for no, (o, (m, p, t, y)) in enumerate(zip(oyun, g[grup]), 1):
        assert uzak(m, p, t) == len(y) and y == o["yol"] and list(t) == o["hedef"]
        assert m == {
            (a, b)
            for a, r in enumerate(o["harita"])
            for b, c in enumerate(r)
            if c == "."
        }
        for i, d in enumerate(o["hamle"]):
            assert list(p) == o["konum"][i] and p in m and p != t
            if model != "kural":
                v = o["puan"][i]
                assert abs(sum(v) - 1) < 1e-6 and v[d] == max(v)
            p = git(p, d)
        son = "duvar" if p not in m else "cikis" if p == t else "limit"
        assert son == o["son"] and (son != "limit" or len(o["hamle"]) == 40)
        say[son] += 1
        say["en_kisa"] += int(son == "cikis" and len(o["hamle"]) == len(y))
        assert sayac[j] == list(
            map(
                str,
                [
                    grup,
                    model,
                    no,
                    son,
                    len(o["hamle"]),
                    len(y),
                    say["cikis"],
                    no - say["cikis"],
                ],
            )
        )
        j += 1
    assert say == Counter(s)
    if model == "3000":
        tekrar = oyna(yukle(3000), g[grup])
        assert all(a["hamle"] == b["hamle"] for a, b in zip(oyun, tekrar))
assert j == len(sayac)
print(j, "kayıt doğrulandı")
