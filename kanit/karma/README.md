# İki Transformer • 17 Aralık 2026

İlk modelin yedi ağırlık dosyası işlem öncesi ve sonrası SHA-256 ile karşılaştırıldı. Değişiklik yok. Karma model aynı 27.409 parametreli mimari ile sıfırdan eğitildi. 7, 11, 15, 21, 25, 31 kenar uzunluklarının her biri için 2.000 farklı harita. 13×13 pencere, hedef yönü ve uzaklığı korunur. [Kod](../../kod/karma.py) · [Ayarlar](egitim.json) · [Ağırlıklar](karma.pt).

Her boyutta 61000 + kenar tohumu. Testteki açık kare düzenleri yeni eğitimde dışlandı. BFS çözümlerinden hamleler havuzlandı. Her boyutun harita sayısı aynı olsa da uzun rotalar daha çok eğitim örneği veriyor. AdamW, 9.000 güncelleme, grup 192. Son 2.000 adımda oran 0,002’den 0,0006’ya indi. İlk ağın eğitimi 3.000 güncelleme ve grup 128 idi. Tohum, veri ve eğitim bütçesi birlikte değiştiğinden farkın ne kadarını tek başına harita çeşitliliğinin açıkladığı bilinmiyor.

## Ortak sınav

[Önceki ek sınavdaki](../buyuk/README.md) aynı 4.000 harita, uçlar ve hamle sınırları. [Kayıt karşılaştırması](karsilastirma.csv). Destek olmadan duvara çarpma turu bitirir. Her satırda biner harita. Sağdaki iki sütun ayrı deneyde her grubun ilk 100 haritasının ortalamasıdır.

|Boyut|İlk çıkış sayısı|Karma çıkış sayısı|İlk destekli hamle|Karma destekli hamle|
|---|---:|---:|---:|---:|
|7×7|899|911|10,58|10,56|
|15×15|425|727|39,30|34,90|
|21×21|245|641|84,36|64,56|
|31×31|117|497|123,94|118,16|

## Arama desteği

Her kararda 13×13 pencere içindeki mevcut konuma bağlı açık kareler ve dört yöndeki bağlantıları taranır. Hedefin yön ve uzaklığı pencere dışındayken de bilinir. Derinlik öncelikli arama gezilmemiş açık komşuları model puanıyla sıralar. Seçenek bitince yığındaki önceki kareye döner. İlk çıkışta durabilir veya başlangıçtan ulaşılabilen tüm açık kareleri ziyaret edip geri gelebilir. Döngülü haritalarda aynı noktaya giden her olası yol dizisini üretmez. Referans BFS rotası karara girmez. Bu destek ağın öğrendiği bir yetenek değildir.

[Geri dönüş kayıtları](yaris.csv) iki modelde de 400/400 çıkış. [Tarayıcı denetimi](../../kod/arayuz/yaris.cjs) her boyutun ilk dört haritasında iki modelin tam turunu bağımsız erişim kümesiyle karşılaştırdı. 32 tam turda eksik kare yok. Ayrıca hedeften kopuk ve başlangıcı kapalı örnekler kontrol edildi. Tarayıcıdaki karma modelin 4.000 desteksiz hamle dizisi Python ile aynı. İlk modelin önceki tek sayısal ayrışması büyük sınav notlarında kayıtlı.

Aynı ortamda yeniden üretim için bölüm kökünden Python 3.12 ile kod/karma.py ve kod/arayuz/derle.py ardından node kod/arayuz/yaris.cjs çalıştırılır. İlk komut yeni modelin dosyalarını yeniler. Kayıtlar ilk ağın dosyalarından ayrıdır.
