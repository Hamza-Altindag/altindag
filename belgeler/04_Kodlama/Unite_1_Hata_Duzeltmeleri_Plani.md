# Ünite 1 — Hata Düzeltmeleri (Plan)

**Tarih:** 20.12.2026 · **Dal:** `unite-1` · **Kaynak:** 20.12.2026 tarihli site incelemesi (hatalar 1–12)

## Kapsam

| Konu | Değer | Karar |
|---|---|---|
| Hatalar | 1–8, 10–12 | Bu ünitede |
| Hata 9 (fotoğrafın renge göre değişmesi) | — | Ünite 2'ye (görseller) |
| Ek düzeltmeler | "perdedır" ek hatası, boş harita kutusu, buton kontrastı, footer yan boşluğu | Bu ünitede |

## Bu ünitede yok

Gerçek fotoğraflar, mobil sabit WhatsApp çubuğu, keşif formu, SEO, testler, gerçek mağaza bilgileri.

## Parçalar ve sıra

| # | Parça | Dosyalar | Bağlı olduğu |
|---|---|---|---|
| 1 | Telefonda ürün sayfası taşması, footer yan boşluğu | `style.css` | — |
| 2 | "İlgileniyorum" butonunun çift tetiklenmesi; favorilere renk kaydı ve mesajda renk | `catalog.js`, `app.js` | — |
| 3 | Ölçü araçları: halı boyu, set adedi, tekstil ölçü seçimi, aracın yalnız uygun ürünlerde çıkması, ondalık virgül | `catalog.js`, `data.js` | — |
| 4 | Sohbet rehberinde kelime başı eşleştirme ve niyet sırası | `chatbot.js` | — |
| 5 | Görünüm çubuğu yalnız sahnesi olan ürünlerde, "Tümüne göz at" bağlantısı | `catalog.js` | — |
| 6 | "perdedır" ek hatası, boş harita kutusu, buton kontrastı | `data.js`, `iletisim.html`, `style.css` | — |

## Varsayılan değerler

| Alan | Değer | Neden |
|---|---|---|
| Halı kenar payı | Her kenarda en az 20 cm (toplam 40 cm) | Ölçü rehberindeki 15–25 cm kuralı |
| Set hesabı | 6'lı setler, `ceil(kişi / 6)` adet | Bardak ve fincan takımları 6'lı satılıyor |
| WhatsApp butonu rengi | `#157a3c` | Beyaz yazıyla 5,41:1 kontrast (WCAG AA) |
| Altın buton rengi | `#8a6420` | Beyaz yazıyla 5,35:1 kontrast |

## Testler

| Test | Ne doğrular |
|---|---|
| 390 px genişlikte ürün sayfası | `scrollWidth` ekran genişliğini geçmiyor |
| "İlgileniyorum" tıklaması | Ürün listeye ekleniyor, menü sayacı 1 oluyor |
| Halı 100×100 / 400×300 / 300×400 / 200×290 | Uygun boy ya da "standart boylardan küçük" mesajı |
| 20 kişi | "4 adet 6'lı set (24 kişilik)" |
| Sohbet: "telefon numaranız", "zebra perde fiyatı", "ne zaman açıksınız" | Sırasıyla iletişim, fiyat, iletişim |
