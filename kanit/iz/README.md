# İz • 17 Aralık 2026

Karma modelinin 31×31 testindeki 501 çarpmanın 467’sinde denenmemiş açık komşu kalmamıştı. Eski eğitim yalnız doğru rotalardan örnek alıyordu. İlk ve Karma dosyalarının özet değerleri işlem öncesi ve sonrasında aynı.

[Ek eğitim](../../kod/iz.py) her boyuttan 400 harita kullandı. 7, 11, 15, 21, 25 ve 31 kare kenarlarda toplam 2.400 harita. 133.524 örneğin 24.498’i dönüş. Başlangıçta doğru komşuya yönelen öğretmen, örnek toplarken üçte bir olasılıkla denenmemiş açık komşular arasından rastgele seçim yapıyor. Çıkmazlarda etiket ilk gelinen yön. Öğretmen uzaklığı ve dönüş etiketi sadece eğitimde. [Adetler](egitim.json).

Karma sabit. Her kareye ilk gelişte ters yön kaydedilir. Ek ağda her aday yön için 5 gösterge var. Komşu duvar, iz, açık veya hedef olabilir. Son gösterge bu kareye ilk geliş yönüne geri bakılıp bakılmadığı. 5 → 24 → 1 ağı bütün yönlere ortak 169 parametre ekler. Puan = 0,17 × Karma logiti + ek ağ puanı. Aynı türdeki yeni açık komşuların sıralaması korunur. Yalnız model seçeneğinde dört yön de serbest, dışarıdan arama, maske ve zorunlu geri dönüş yok. İlk giriş yönü elle sağlanan bellektir. Geri dönüş ve tam tarama modları ayrıca DFS kullanır.

## Yalnız model sonuçları

[Ortak kayıtlar](karsilastirma.csv) önceki testlerden. Her birinde 1.000 harita. İlk pilotta ek iki komşuluk özelliği ve Karma olasılığı da kullanıldı. 31×31’de 829 çıkış ve 82 en kısa yol görüldüğü için bu ek özellikler çıkarıldı. Ortak testler bu kararda kullanıldığından bağımsız son kontrol 500 yeni 19×19 haritadır.

|Boyut|Karma çıktı|İz çıktı|En kısa yol sayısı, iki modelde aynı|
|---|---:|---:|---:|
|7|911|991|863|
|15|727|948|528|
|21|641|911|379|
|31|497|846|201|
|19 (500 yeni)|328|466|192|

[19×19 kayıtları](yeni19.json) tohum 98321, %31 duvar olasılığı, en az 18 adımlık bağlı başlangıç ve hedef. 152 hamle sınırı. İlk dört boyutta İz’nin 304 başarısız turunun tamamında hamle hakkı doldu. Bu sonuç daha iyi hata toparlama gösterir. Daha iyi en kısa yol planlaması veya her labirentte başarı kanıtı yok.

Python 3.12 bölüm ortamında kod/iz.py, kod/iz_sina.py, kod/arayuz/derle.py ve ardından node kod/arayuz/iz.cjs. [Sınav](../../kod/iz_sina.py) ve [tarayıcı hesap kontrolü](../../kod/arayuz/iz.cjs) için 4.000 ortak rotanın tamamı eşleşti. İz tek başına çalışmak için Karma ağırlıklarına da ihtiyaç duyar. HTML her ikisini içerir.
