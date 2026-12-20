# Ünite 3 — WhatsApp'a Giden Yol (Rapor)

**Tarih:** 20.12.2026 · **Dal:** `unite-3` · **Plan:** [Unite_3_WhatsApp_Yolu_Plani.md](Unite_3_WhatsApp_Yolu_Plani.md)

## Ne yapıldı

| Parça | Sonuç | Dosyalar |
|---|---|---|
| Hızlı yardım | Altın sohbet balonu yerine yeşil WhatsApp balonu. Açılan pencerenin adı "Hızlı yardım", en üstte "WhatsApp'tan yaz"; "çevrimiçi" noktası kaldırıldı. Ürün sayfasında WhatsApp mesajı o ürünü ve rengi içerir | `chatbot.js`, `app.js`, `style.css` |
| Klavye ve ekran okuyucu | Pencere `role="dialog"`, balonda `aria-expanded`; Esc ile kapanır, odak pencereye geçer ve kapanınca balona döner; yeni mesajlar `aria-live` ile duyurulur. Dokunmatik ekranda klavye kendiliğinden açılmaz | `chatbot.js` |
| Başlıkta WhatsApp | Telefonda logonun yanında yeşil WhatsApp simgesi; mobil menüdeki WhatsApp düğmesi yuvarlak ve tam genişlik; "Ürünler" ayırıcı çizgisi tam genişlik | `app.js`, `style.css` |
| Sabit eylem çubuğu | Ürün sayfasında ≤ 760 px: "WhatsApp'tan fiyat al" + "Ara". Renk değişince mesaj güncellenir; balon çubuğun üstüne çıkar, içerik örtülmez | `catalog.js`, `style.css` |
| Ücretsiz keşif formu | İletişim sayfasında `#kesif`: ilçe/mahalle, ürün, saat aralığı, gün (en erken yarın), not. "WhatsApp'ta gönder" hazır mesajı açar; veri sitede saklanmaz | `kesif.js`, `iletisim.html`, `style.css` |
| Keşif bağlantıları | Ana sayfanın ikinci butonu "Ücretsiz keşif iste"; "Nasıl çalışır" kartında bağlantı; perde ve halı ürün sayfalarında "Evinize gelip ölçelim"; hızlı yardımdaki perde ölçüsü cevabında form bağlantısı | `index.html`, `catalog.js`, `chatbot.js` |
| Keşif ayarı | `config.js → kesif.aktif: false` olunca form, ana sayfa butonu (Hakkımızda'ya döner), kart ve bağlantılar gizlenir | `config.js` |
| Sayılabilir mesajlar | Her hazır WhatsApp mesajında "web siteniz" geçer. Ortak `A.waIsaret()` eksikse "web sitenizden yazıyorum;" ekler, böylece ileride eklenen mesajlar da işaretli olur | `app.js`, `config.js` |
| Favori mesajı | İsteğe bağlı "İlçeniz" alanı mesaja "İlçem: …" olarak eklenir; liste değişince yazılan ilçe korunur | `catalog.js`, `style.css` |
| Metinler | "chatbot" ve "rehber" yerine "Hızlı yardım"; iletişim sayfasındaki chatbot bölümünün yerini keşif formu aldı | `index.html`, `iletisim.html` |
| Bağlantıyla gelinen bölüm | Sabit başlık bölüm başlığını örtmesin diye `scroll-margin-top` | `style.css` |

## Testler

Görünmez (headless) Chrome ile yerel sunucuda çalıştırıldı. Hepsi geçti; Ünite 1 ve 2 testleri de tekrar çalıştırıldı ve geçti (40 test).

| Test | Sonuç |
|---|---|
| Hızlı yardım | Açılıyor, başlık "Hızlı yardım", nokta yok, odak içeride, `aria-live="polite"`, Esc kapatıyor, odak balona dönüyor |
| Balon rengi | `#157a3c` (beyaz simgeyle 5,41:1) |
| 390 px ürün sayfası | Çubuk ekranın altında, balon çubuğun üstünde, alt boşluk çubuk kadar, taşma yok; renk değişince çubuk ve hızlı yardım mesajı yeni rengi içeriyor |
| 390 px başlık | WhatsApp simgesi menü düğmesinin solunda, aynı hizada |
| Masaüstü | Çubuk ve başlık simgesi gizli, sayfa altında ek boşluk yok |
| Keşif formu | Boş ilçeyle gönderilmiyor; dolu formdan "İlçe / mahalle, Ürün: Halı, Uygun gün: 24.12.2026 Perşembe, Saat: Öğle (12:00 – 15:00), Not" içeren mesaj açılıyor; en erken gün yarın |
| `kesif.aktif = false` | Ana sayfa butonu "Hakkımızda", keşif kartı ve iletişim formu gizli |
| Keşif bağlantısı | Perde ürününde var, çaydanlıkta yok |
| Hazır mesajlar | 9 sayfadaki tüm WhatsApp linklerinde "web siteniz" tam bir kez geçiyor; ölçü yardımcısı mesajı da işaretli |
| Favori mesajı | "İlçem: Merkez" ekleniyor, liste yenilenince ilçe korunuyor |
| 390 px iletişim | Taşma yok |

## Bilinen sorunlar / sonraki işler

- **Gerçek mağaza bilgileri yok.** WhatsApp numarası örnek olduğu için bütün bu yollar şu an var olmayan bir numaraya gidiyor. Numara, telefon, adres ve harita `config.js`'e girilmeli.
- **Doğrulanmamış iddialar:** "Ücretsiz keşif", "montaj", "1998'den beri" mağaza sahibiyle doğrulanmalı. Keşif verilmiyorsa `kesif.aktif: false` yeterli; duyuru şeridindeki metin de `config.js`'den değiştirilir.
- `kesif.aktif = false` iken ürün sayfasındaki keşif bağlantısının gizlenmesi kodda koşula bağlı, ama otomatik testte ayrıca denenmedi.
- Ölçü yardımcısında hesaplanan ölçü favori mesajına eklenmiyor; ürün sayfasındaki ölçü mesajı ayrı gönderiliyor.
- Telefonda ürün sayfasında iki yeşil düğme var (balon ve çubuk); balon hızlı yardımı da açtığı için bırakıldı.
