# Eğitimsiz aktarım deneyi • 17 Aralık 2026

7×7 üzerinde eğitilmiş son model, yeni eğitim veya parametre değişikliği yok. yon-3000.pt SHA-256 değeri 818bfaa1a5dde686db4983a1d63795206716216801aa7bf192f4ea1cf19af54a. [Kod](../../kod/buyuk.py) ve [özet](ozet.csv). Bölüm dizininde Python 3.12 ile kod/buyuk.py çalıştırılır.

Hücrelerin yalnız merkezin altı kare çevresindeki 13×13 penceresi verilir. Duvar arkasını da gören bir kare kesit. Dışarıdaki hedefin işaretli ve mutlak satır ve sütun farkları ek girdide korunur. Yönleri maskeleme yok. Eski ziyaretler görüş içine döndüğünde görünür. Tüm haritayı bilen BFS yalnız örnek kabulü ve referans için.

Her boyutta 1.000 ayrı açık kare düzeni. Rastgele tohum 17000 + kenar. Açık alan sayısı 29/49 ile 38/49 oranlarının en yakın tamsayı sınırları arasında eşit olasılıkla seçilir. En kısa yol kenar uzunluğu eksi birden kısa olamaz. Yeni 7×7 kontrol grubu eski 900/1000 ölçümünden farklı. Haritalar arasında mesafe ve zorluk da değişiyor. Fark yalnız görüş alanına bağlanamaz.

|Kenar|Kayıt|Hamle sınırı|Çıktı|En kısa|Duvar veya sınır|Limit|İlk 40 hamlede çıktı|
|---|---|---:|---:|---:|---:|---:|---:|
|7|[JSON](7.json)|40|899|818|100|1|899|
|15|[JSON](15.json)|120|425|258|575|0|425|
|21|[JSON](21.json)|168|245|114|754|1|242|
|31|[JSON](31.json)|248|117|46|883|0|89|

Tarayıcıda iki boyut da 7 veya altındaysa sınır 40, diğer durumlarda 4 × (genişlik + yükseklik). Tüm sayılarda payda 1.000. 15×15 boyutunda başlangıçta çıkışı pencere dışında kalan 890 denemenin 399’unda model çıktı. Her JSON’da sıra birden, koordinatlar sıfırdan başlar. hamle model kararı, yol BFS çözümü, konum geçerli adımlar. Yönler 0 yukarı, 1 sağ, 2 aşağı, 3 sol.

Tarayıcı denetimi 4.000 turun sonuçları aynı. 3.999 rota birebir aynı. 21×21 kayıt 255 hamle 24 için toplu PyTorch yukarı ve solu eşit puanladığından yukarı seçti. Tekil PyTorch ve tarayıcı solu seçti. Tarayıcı pay farkı yaklaşık 0,000000103. İkisi de duvar. kontrol.cjs tüm ayrışmaları raporlar, ilk farklı seçimde pay farkı 0,000001 altındaysa ve sonuç aynıysa sayısal yakınlık olarak ayırır.
