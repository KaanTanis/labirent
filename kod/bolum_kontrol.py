"""003 anlatısındaki eşleşmeleri kayıtlar üzerinden yeniden doğrula."""

import csv
import json
from collections import Counter
from pathlib import Path

K = Path(__file__).resolve().parents[1] / "kanit"


def oku(s):
    return json.loads((K / s).read_text())


def tablo(s):
    with (K / s).open(encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))


def say(s):
    return Counter(a["son"] for a in oku("labirent/" + s + ".json"))


d = oku("kavsak.json")
a = d["53"]
assert [len(a[k]["hamle"]) for k in ["3000", "karma", "iz", "rota"]] == [4, 9, 52, 18]
assert a["iz"]["yol"][34:] == a["rota"]["yol"]
assert a["rota"]["yol"][0] == a["iz"]["yol"][0]
assert [i["kind"] for i in a["rota"]["plans"][0]] == [
    "Duvar",
    "Tahmin",
    "Çıkmaz",
    "Çıkmaz",
]
assert [i["len"] for i in d["238"]["rota"]["plans"][3]] == [20, None, 20, 18]
assert [len(d["238"][k]["hamle"]) for k in ("iz", "rota")] == [23, 47]
ilk = oku("labirent/ilk.json")


def noron(son, ilk_giris=1):
    return ilk_giris * 2 + 0 * 3 + son * (-1) + 0.5


assert noron(1) == ilk["noron"] == 1.5 and noron(0) == 2.5 and noron(0, 0) == 0.5
assert noron(1, 0) == -0.5 and [max(0, noron(1, x)) for x in (0, 1)] == [0, 1.5]
assert oku("labirent/once-3000.json")[6]["hamle"] == [3] * 5 + [0] * 4
assert ilk["100"]["secim"] == [0, 1, 2, 3]
assert (
    max(ilk["iki_acik"]) == ilk["iki_acik"][3]
    and round(100 * ilk["iki_acik"][3], 2) == 87.74
)
assert [say("ana-" + str(i))["cikis"] for i in (0, 10, 100, 500, 1000, 2000, 3000)] == [
    48,
    337,
    770,
    872,
    881,
    907,
    900,
]
for x, y, loss, gain in [
    ("ana-2000", "ana-3000", 39, 32),
    ("once-3000", "duvar-3000", 26, 2),
]:
    pairs = Counter(
        (a["son"], b["son"])
        for a, b in zip(*[oku("labirent/" + k + ".json") for k in (x, y)])
    )
    assert pairs["cikis", "duvar"] == loss and pairs["duvar", "cikis"] == gain
assert len(tablo("labirent/sayac.csv")) == 9162
dfs = tablo("karma/yaris.csv")
assert len(dfs) == 800 and all(
    int(r["ilk_cikis"]) >= int(r["en_kisa"]) > 0 for r in dfs
)
p = [
    r
    for r in tablo("iz/pilot/karsilastirma.csv")
    if r["boyut"] == "31" and r["iz"] == "cikis"
]
assert len(p) == 829 and sum(r["iz_adim"] == r["en_kisa"] for r in p) == 82
a = tablo("rota/yaris.csv")
assert len(a) == 4500
report = {}
for n in [7, 15, 19, 21, 31]:
    b = [r for r in a if r["boyut"] == str(n)]
    row = {}
    if n != 19:
        for name, folder in [("ilk", "buyuk"), ("karma", "karma")]:
            t = oku(f"{folder}/{n}.json")
            row[name] = sum(x["son"] == "cikis" for x in t)
    for name in ("iz", "rota"):
        row[name] = sum(x[name + "_son"] == "cikis" for x in b)
        row[name + "_en_kisa"] = sum(
            x[name + "_son"] == "cikis" and x[name + "_adim"] == x["en_kisa"] for x in b
        )
    assert all(r["rota_son"] == "cikis" for r in b)
    row["rota_kazandi"] = sum(
        r["iz_son"] != "cikis" or int(r["rota_adim"]) < int(r["iz_adim"]) for r in b
    )
    row["iz_kazandi"] = sum(
        r["iz_son"] == "cikis" and int(r["iz_adim"]) < int(r["rota_adim"]) for r in b
    )
    report[n] = row
assert [
    sum(r[k] for r in report.values())
    for k in ["iz", "rota", "iz_en_kisa", "rota_en_kisa", "rota_kazandi", "iz_kazandi"]
] == [4162, 4500, 2163, 3788, 2235, 103]
print(json.dumps(report, indent=2))
