# Labirent · _kaan 003

[Labirent atölyesini aç](https://labirent.kaantanis.com/)

Bizim kardeşleri biraz da sen gezdir. Bir duvar çiz, başlangıcı ve bayrağı yerleştir, sonra iki modeli aynı haritada yarıştır. En kısa yolu bulabildiler mi? Tek bir duvarı değiştirip tekrar dene.

## Kurmadan çalıştır

Depoyu indirip `Labirent.html` dosyasını tarayıcıda aç. Model ağırlıkları sayfanın içinde. Hesaplama cihazında yapılır. Sağ ve sol oklarla hamleleri inceleyebilir, boşluk tuşuyla oynatıp durdurabilirsin.

## Modeller nasıl karar veriyor?

- [Tosun](kod/labirent.py) duvara toslaya toslaya adını aldı. 7×7 labirentlerde eğitilen bir Transformer. Bir sonraki yönü puanlıyor.
- [Karma](kod/karma.py) farklı boyutlardan örneklerle eğitildi.
- [İz](kod/iz.py) geçmiş hamlelerden gelen bilgiyi kullanıyor.
- [Rota](kod/arayuz/rota.js) gözlenen haritayı bellekte tutuyor. Arama algoritması kodla yazıldı. Eşit uzunluktaki seçenekleri sıralamak için [öğrenilen katsayılar](kanit/rota/agirlik.json) kullanılıyor.

[4.500 labirentlik deneyde](kanit/rota/yaris.csv) İz 4.162, Rota 4.500 kez çıkışa ulaştı. Rota bunların 3.788’inde en kısa yolu buldu. Sonuçlar bu deney kümesine ait. [Yöntem ve sınırlar](kanit/rota/README.md)

Tosun’un yedi eğitim aşaması aynı yeşil kareyle gösterilir. İz mavi, Karma eflatun, Rota mor daireyle işaretlenir. Renkler yarış sırasına göre değişmez.

| Model | Renk | Kod |
|---|---|---|
| Tosun | Yeşil | `#007964` |
| Karma | Eflatun | `#AD3587` |
| İz | Mavi | `#125EB5` |
| Rota | Mor | `#6145B4` |

## Kayıtları doğrula

Depo kökünde Python 3.12 ve Node.js 22 ile çalıştırabilirsin. Bu üç kontrol için PyTorch kurulumu gerekmez.

```sh
python3 kod/bolum_kontrol.py
node kod/arayuz/kontrol.cjs
node kod/arayuz/rota_kontrol.cjs
```

## Modeli Python ile dene

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r kod/requirements.txt
.venv/bin/python kod/dene.py haritam.txt
.venv/bin/python kod/arayuz/derle.py
```

Son komut tarayıcı uygulamasını kayıtlı ağırlıklardan yeniden oluşturur. Eğitim ve yarış betikleri kanit dizinindeki dosyaları değiştirebilir. Yeni deneyler için ayrı bir çalışma kopyası kullan.
