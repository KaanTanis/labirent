"""python kod/dene.py haritam.txt • 7 satır × 7 sütun, S başlangıç, G çıkış, # duvar, . açık"""

import argparse
import json
from pathlib import Path

from sina import cozum, oyna, yukle


def oku(dosya):
    satir = dosya.read_text().splitlines()
    if len(satir) != 7 or any(len(r) != 7 or set(r) - set("#.SG") for r in satir):
        raise ValueError("Yedi satırda yedişer karakter kullanın. # . S G")

    def nokta(c):
        metin = "".join(satir)
        if metin.count(c) != 1:
            raise ValueError(f"Tam bir {c} gerekli")
        return divmod(metin.index(c), 7)

    m = {(i, j) for i, r in enumerate(satir) for j, c in enumerate(r) if c != "#"}
    return m, nokta("S"), nokta("G")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("harita", type=Path)
    p.add_argument("--json", action="store_true")
    args = p.parse_args()
    m, s, g = oku(args.harita)
    o = oyna(yukle(3000), [(m, s, g, [])])[0]
    o["yol"] = cozum(m, s, g)
    if args.json:
        print(json.dumps(o))
    else:
        print(args.harita.read_text())
        for i, (d, v) in enumerate(zip(o["hamle"], o["puan"]), 1):
            print(i, o["konum"][i - 1], "↑→↓←"[d], f"{v[d]:.2%}")
        print(
            {
                "duvar": "Duvara çarptı",
                "limit": "40 hamle doldu",
                "cikis": "Çıkışa ulaştı",
            }[o["son"]]
        )
        print("En kısa yol", "".join("↑→↓←"[d] for d in o["yol"]) or "yok")
