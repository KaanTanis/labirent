# Labirent · _kaan 003

[Atölyeyi aç](https://labirent.kaantanis.com/) · [Videoyu izle](https://youtu.be/UZSiFroF2JI) · [Mimari](MIMARI.md) · [Katkı rehberi](CONTRIBUTING.md) · [MIT](LICENSE)

Bir kavşakta iki yol da aynı uzunlukta görünüyorsa hangisini seçersin? Bu projede küçük bir Transformer’ın kararlarını, geçmiş hamleleri hatırlayan bir modelle ve gördüğü haritayı adım adım güncelleyen bir planlayıcıyla karşılaştırabilirsin.

Her iki menüde de aynı 10 seçenek var. Tosun’un eğitimle nasıl değiştiğini görmek için bir tarafta **Tosun · Eğitimsiz**, diğer tarafta **Tosun · 3.000** seç. Aynı labirentte ilk kez nerede farklı bir yöne gittiklerine bak.

Telefonda haritayı değiştirmek için **Düzenle**’ye dokun. İşin bitince **Bitti**’ye bas. Böylece haritanın üzerinden kaydırırken yanlışlıkla duvar çizmezsin. Yarış düğmeleri haritanın hemen altında.

## İlk deneyini yap

1. [Labirent atölyesini](https://labirent.kaantanis.com/) aç veya depoyu indirip `Labirent.html` dosyasına çift tıkla. Ağırlıklar sayfanın içinde. İnternet bağlantısı gerekmez.
2. **15×15 · Çıkmaz 53** haritasında mavi İz ile mor Rota’yı seç. İlk kavşakta hangisi sağa dönecek?
3. Ok tuşlarıyla hamleleri incele. Boşluk tuşuyla yarışı oynatıp durdur. Tek bir duvarı değiştir ve yeniden dene.

## 4.500 labirentte ne oldu?

| Model | Çıkışa ulaştı | En kısa yolu buldu | Yarışı kazandı |
|---|---:|---:|---:|
| İz | 4.162 | 2.163 | 103 |
| Rota | 4.500 | 3.788 | 2.235 |

2.162 yarış berabere bitti. İkisi de çıkarsa daha az hamle yapan kazanır. Haritalar çözülebilir ve iki modele aynı hamle sınırı uygulanır. Sonuçlar bu deney kümesiyle sınırlıdır.

**143 nereden geliyor?** Rota’nın haritasını ve yol hesabını sabit tuttuk. Eşitlikte İz’in puanını kullandığımızda 3.645, öğrenilen sıralamayı kullandığımızda 3.788 en kısa çözüm elde ettik. Aradaki **net 143** farkın ölçüldüğü deney, İz’in tek başına kazandığı 103 yarıştan ayrıdır.

[Yarış kayıtları](kanit/rota/yaris.csv) · [Eşitlik kontrolü](kanit/rota/esitlik-kontrol.csv) · [Yöntem ve sınırlar](kanit/rota/README.md)

## Modeller

| Renk | Model | Karar yöntemi |
|---|---|---|
| Yeşil | [Tosun](kod/labirent.py) | 7×7 haritalarda eğitilen Transformer dört yönü puanlar. Yedi eğitim aşaması aynı renktedir. |
| Eflatun | [Karma](kod/karma.py) | Aynı mimariyi farklı harita boyutlarıyla eğitir. |
| Mavi | [İz](kod/iz.py) | Karma’nın çıktılarını ve geçmiş hamleleri kullanır. |
| Mor | [Rota](kod/arayuz/rota.js) | Gözlenen haritada yol arar. Kalan eşitlikleri öğrenilen katsayılarla çözer. |

## Sonuçları doğrula

Depo kökünde Python 3.12 ve Node.js 22 kullan. Bu kontroller için PyTorch gerekmez.

```sh
python3 kod/bolum_kontrol.py
node kod/arayuz/kontrol.cjs
node kod/arayuz/rota_kontrol.cjs
node kod/arayuz/rota_test.cjs
node kod/arayuz/rota_esitlik_kontrol.cjs
```

## Modeli çalıştır ve tüm deneyleri denetle

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r kod/requirements.txt
.venv/bin/python kod/dene.py haritam.txt
.venv/bin/python tests/check.py
```

Windows’ta Python yolu `.venv\Scripts\python.exe`. Kendi 7×7 haritan için [örnekteki](haritam.txt) gibi tek bir S ve G kullan. Duvarları #, açık kareleri nokta ile göster.

Testler mevcut kayıtları okur. Yeni bir eğitim çalıştıracaksan ayrı bir çalışma kopyası kullan. Eğitim betikleri kayıtlı ağırlıkları değiştirebilir. Arayüz testi ve paket oluşturma adımları [katkı rehberinde](CONTRIBUTING.md).

## Lisans

Bu depodaki kod, model ağırlıkları ve deney kayıtlarının tamamı [MIT lisansı](LICENSE) kapsamındadır.
