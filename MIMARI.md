# Bir hamlenin anatomisi

## Eğitimden tarayıcıya

```mermaid
flowchart LR
  A[Python ve PyTorch] --> B[kanit içindeki .pt ağırlıkları]
  B --> C[derle.py]
  C --> D[agirliklar.json]
  C --> E[Labirent.html]
  F[model.js ve rota.js] --> E
  G[panel.js ve sayfa.html] --> E
  F --> H[Node.js doğrulamaları]
  D --> H
  I[agirlik.json] --> C
  I --> H
```

[Derleyici](kod/arayuz/derle.py) tensörleri küçük uçlu 32 bit kayan nokta dizileri olarak paketler. Tarayıcı tek HTML dosyasını kullanır. Node testleri aynı kaynak modüllerini yükler. `--check` seçeneği iki çıktıyı kaynaklardan bellekte yeniden kurup bayt bayt karşılaştırır.

## Karar sırası

1. [Model](kod/arayuz/model.js) konumu satır × genişlik + sütun olarak tutar. Yön sırası yukarı, sağ, aşağı, soldur. Node tarafında yeni bir harita boyutuna geçerken `init(genişlik, yükseklik)` çağrılır. Boyutlar modül düzeyinde tutulduğundan farklı boyutlu yarışlar sırayla çalıştırılır.
2. `karar` 13×13 görüş penceresini dört yöne çevirir. Hedefin konumu bilinir. İz, ilk giriş yönünü de kullanır. `tur` her yarış için ayrı ziyaret ve görüş belleği oluşturur.
3. [Rota](kod/arayuz/rota.js) gözlenen açık yolları ve duvarları hatırlar. Bilinmeyen hücreleri geçilebilir varsayarak hedeften geriye doğru genişlik öncelikli arama yapar. O anki kavşak aramadan çıkarılır. Bir kolun devamı ancak aynı kavşağa dönerek mümkünse o kol çıkmaz sayılır.
4. En kısa tahmini mesafe önceliklidir. Eşitlikte tamamen gözlenmiş yol öne çıkar. Kalan seçenekleri sıralamak için İz puanı, bilinmeyen kareler ve ağırlıklı yol sayısı kullanılır. [Eğitim betiği](kod/arayuz/rota_egit.cjs) 10.000 denemedeki 743 yön çiftinden katsayıları yeniden hesaplar.
5. Bağımsız `bfs` tam haritada referans uzunluğunu bulur. Bu uzunluk değerlendirmede kullanılır. Standart yarış, geri dönüş ve tam tarama ayrı çalışma biçimleridir.

## Hangi test neyi koruyor?

- `denetle.py` Python kayıtlarını ve uzaklık hesabını denetler.
- `kontrol.cjs` Tosun’un hamle ve puanlarını karşılaştırır. 21×21 harita 255, adım 24’teki önceden bilinen sayısal eşitliğe yakın durumda hem JavaScript hamle dizisi hem de 0,000001 puan farkı sınırı kontrol edilir.
- `rota_kontrol.cjs` görüş sınırını, belleği, bağlantısız haritayı ve İz’in 4.500 izini doğrular.
- `rota_test.cjs` Rota’nın her hamlesini, duvarları, bitişi ve yarış tablosunu yeniden hesaplayıp kayıtlarla karşılaştırır.
- `rota_esitlik_kontrol.cjs` sadece son eşitlik kararını değiştirir. Referans olarak bir önceki testin doğruladığı Rota izlerini kullanır.
- `tests/ui.cjs` paketlenmiş sayfadaki on örneği jsdom ile açar. İleri adımı ve başlangıca dönüşü denetler. Görsel karşılaştırma yapmaz.
