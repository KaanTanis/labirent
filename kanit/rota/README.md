# Rota • 17 Aralık 2026

İz sabit kaldı. Rota onun yön puanlarını, gözlenen haritanın belleğini, bir grafik aramasını ve eşit uzunluktaki seçenekler için öğrenilen bir sıralamayı kullanır. Bu hibrit bir sistemdir. Sonuçtaki artışın ne kadarının tek başına öğrenilen sıralamadan geldiği ölçülmedi.

## Karar

Her adımda modelin çevresinde altı kare yarıçaplı 13×13 pencere kaydedilir. Harita boyutu ve hedef konumu baştan bilinir. Görülmeyen hücreler açık varsayılır. [Planlayıcı](../../kod/arayuz/rota.js) kavşağın kendisini geçici olarak çıkarıp hedeften ters yönde uzaklık hesaplar. Bir komşudan hedefe bu iyimser grafikte bile varılamıyorsa o kolu çıkmaz sayar. Bu, aynı kavşağa dönmek zorunda kalınacağı anlamına gelir. Yeni bilgi geldikçe yeniden planlar.

Standart yarışta önce en kısa tahmini mesafe, eşitlikte tamamen gözlenmiş yol tercih edilir. Kalan eşitliklerde İz payları, olası devamların sayısı ve görülmemiş kare sayısı kullanılır. [Sıralama eğitimi](../../kod/arayuz/rota_egit.cjs) 13, 17, 23 ve 29 boyutlarında toplam 10.000 ayrı eğitim denemesi üretti. Başlangıçta eşit tahminli ama gerçek uzaklıkları farklı 743 yön çifti ile lojistik sıralama öğrenildi. [Katsayılar](agirlik.json). Tam harita referansı yalnız eğitim etiketi ve değerlendirme içindir. Planlayıcı kendi keşif haritasını kullanır. Tam tarama ve geri dönüş modları ayrıca derinlik öncelikli arama kullanır ve standart yarışa dahil edilmedi.

## Eşli yarış

[Satır bazında sonuçlar](yaris.csv). Her grupta ortak harita, aynı uçlar ve hamle sınırı. Çıkamayan yarışmacı bitirene karşı kaybeder. İz’in önceki ölçümlerinde kullanılan gruplar. Tüm rotalar JSON kayıtlarında yön dizisi olarak saklanır. 19×19 haritalar kanit/iz/yeni19.json içinde, diğerleri kanit/karma altında aynı boyut ve sıra ile bulunur.

|Boyut|Adet|İz en kısa|Rota en kısa|Rota kazandı|İz kazandı|Berabere|
|---|---:|---:|---:|---:|---:|---:|
|7|1000|863|1000|137|0|863|
|15|1000|528|927|463|12|525|
|19|500|192|429|297|7|196|
|21|1000|379|800|588|37|375|
|31|1000|201|632|750|47|203|

Bu 4.500 çözülebilir haritada İz 4.162, Rota 4.500 çıkış buldu. Rota için başka haritalarda kesin başarı veya en kısa yol garantisi yok. 15×15 örnek 53’te İz sola gidiyor. Rota sol ve aşağıyı çıkmaz olarak görüyor, sağa yöneliyor. İlk tahmin 18, gerçek en kısa yol 18, İz 52.

## Tekrarlama

Depo kökünde aşağıdaki betikleri sırayla çalıştır. Hiçbiri deney kayıtlarını değiştirmez.

```sh
node kod/arayuz/rota_egit.cjs
node kod/arayuz/rota_kontrol.cjs
node kod/arayuz/rota_test.cjs
node kod/arayuz/rota_esitlik_kontrol.cjs
```

Son kontrol [4.500 satırı](esitlik-kontrol.csv) ayrı ayrı doğrular. Aynı planlayıcıda son eşitliği İz puanı çözerse 3.645, öğrenilmiş sıralama çözerse 3.788 en kısa yol bulunur. Net fark 143. [Mimari ve kontroller](../../MIMARI.md)
