"""Eğitilmiş bloğun hesabını açık işlemlerle tekrar et."""

import json

import torch
from labirent import K, durum
from sina import sinavlar, yukle

torch.set_num_threads(1)


@torch.no_grad()
def bak(model, x):
    b = model.blok
    a = b.self_attn
    h = model.giris(x)
    q, k, v = (h @ a.in_proj_weight.T + a.in_proj_bias).chunk(3, -1)
    q, k, v = [z.reshape(-1, 4, 4, 12).transpose(1, 2) for z in (q, k, v)]
    skor = q @ k.transpose(-1, -2) / (12**0.5)
    pay = skor.softmax(-1)
    karisim = (pay @ v).transpose(1, 2).reshape(-1, 4, 48)
    h = b.norm1(h + a.out_proj(karisim))
    h = b.norm2(h + b.linear2(torch.relu(b.linear1(h))))
    sonuc = model.puan(h).squeeze(-1)
    torch.testing.assert_close(sonuc, model(x), atol=1e-5, rtol=1e-5)
    return pay, sonuc.softmax(-1)


if __name__ == "__main__":
    g = sinavlar()
    model = yukle(3000)
    rapor = {}
    for isim in ["once", "duvar"]:
        m, p, t, _ = g[isim][6]
        pay, son = bak(model, torch.tensor(durum(m, p, t, set()))[None])
        rapor[isim] = dict(pay=pay[0].tolist(), son=son[0].tolist())
        print(isim, pay[0, 0, 0], son)
    (K / "mercek.json").write_text(json.dumps(rapor, indent=2))
