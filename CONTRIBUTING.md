# Katkı rehberi

[Kurulumu](README.md) tamamla. Değişikliği ayrı bir dalda yap. Python için 3.12, JavaScript için Node.js 22 kullan.

## Kaynakları düzenle

Tarayıcı davranışı için `kod/arayuz` içindeki kaynakları değiştir. Üretilen HTML ve ağırlık paketini elle düzenleme. Kaynak değiştiğinde şu komutları depo kökünde çalıştır.

```sh
.venv/bin/python kod/arayuz/derle.py
.venv/bin/python tests/check.py
npm install --prefix .venv/ui --ignore-scripts --no-audit --no-fund jsdom@26.1.0
NODE_PATH=.venv/ui/node_modules node tests/ui.cjs
git diff --exit-code -- kanit
```

Yalnız paket tutarlılığını kontrol etmek için `derle.py --check` kullan. Python kodunu Ruff, JavaScript kodunu Prettier ile biçimlendir. Büyük model dosyalarını ve ham deney kayıtlarını yalnızca deneyin kendisi değişiyorsa güncelle.

## Bir karar farklıysa

Harita boyutunu, örnek numarasını, ilk ayrışan hamleyi ve iki yönün puanlarını paylaş. Eski sonuçların üstüne yazarak test geçirme. Yeni bir deney için tohumları, eğitim ve sınav ayrımını, hamle sınırlarını ve karşılaştırma yöntemini belgeleyerek ayrı bir veri kümesi kullan.

Değişiklik isteğinde amacı, çalıştırdığın kontrolleri ve varsa sonuç farklarını belirt. Görsel değişikliklerde aynı haritanın önceki ve sonraki görünümünü ekle.
