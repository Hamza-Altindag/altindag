# Ünite 3 — WhatsApp'a Giden Yol (Plan)

**Tarih:** 20.12.2026 · **Dal:** `unite-3` · **Kaynak:** site incelemesi, "Müşteri kazanma" ve "Eksik güven sinyalleri" bölümleri

Sitenin tek dönüşüm hedefi bir WhatsApp mesajı. Bu ünite o yolu kısaltır ve gelen mesajları sayılabilir yapar.

## Kapsam

| Konu | Değer | Karar |
|---|---|---|
| Telefonda sabit eylem çubuğu | Ürün sayfasında, ≤ 760 px: "WhatsApp'tan fiyat al" + "Ara" | Renk değişince mesaj da değişir |
| Başlıkta WhatsApp | Telefonda logonun yanında WhatsApp simgesi | Menüyü açmadan ulaşılır |
| Sohbet balonu | Yeşil WhatsApp balonu; açılınca "Hızlı yardım" penceresi, en üstte "WhatsApp'tan yaz" | İkisi tek düğmede birleşir |
| Sohbet penceresi | "çevrimiçi" noktası kalkar, ad "Hızlı yardım"; Esc ile kapanır, odak yönetimi, yeni mesajlar ekran okuyucuya duyurulur | Canlı destek izlenimi verilmez |
| Ücretsiz keşif formu | İletişim sayfasında `#kesif`: ilçe/mahalle, ürün, uygun gün, saat aralığı, not | Gönder → hazır WhatsApp mesajı; veri sitede saklanmaz |
| Ana sayfa | İkinci buton "Hakkımızda" yerine "Ücretsiz keşif iste" | — |
| Hazır mesajlar | Hepsinde "web sitenizden / web sitenizdeki" ifadesi | Siteden gelen sohbetler sayılabilir |
| Favori mesajı | İsteğe bağlı ilçe alanı mesaja eklenir | — |
| Metinler | "chatbot", "rehber" yerine "Hızlı yardım" | — |

## Bu ünitede yok

Gerçek mağaza bilgileri (Hamza'dan gelecek), fiyat bandı (mağaza sahibinin kararı), analitik, SEO ve link önizlemeleri, koyu tema (Ünite 4).

## Parçalar ve sıra

| # | Parça | Dosyalar | Bağlı olduğu |
|---|---|---|---|
| 1 | Hızlı yardım: birleşik balon, pencere metinleri, klavye ve ekran okuyucu | `chatbot.js`, `style.css` | — |
| 2 | Telefon: başlıkta WhatsApp, ürün sayfasında sabit eylem çubuğu | `app.js`, `catalog.js`, `style.css` | 1 |
| 3 | Ücretsiz keşif formu ve ana sayfa butonu | `iletisim.html`, `assets/js/kesif.js`, `config.js`, `index.html` | — |
| 4 | Hazır mesajlar ve favori mesajında ilçe | `config.js`, `app.js`, `chatbot.js`, `catalog.js`, sayfalar | 3 |
| 5 | README, rapor | `README.md`, belgeler | 4 |

## Varsayılan değerler

| Alan | Değer | Neden |
|---|---|---|
| Keşif hizmeti | `config.js → kesif.aktif: true` | Site zaten "ücretsiz keşif" diyor; mağaza vermiyorsa `false` yapılınca form ve butonlar gizlenir |
| Saat aralıkları | 09–12, 12–15, 15–19 | Mağazanın hafta içi çalışma saatleri |
| En erken gün | Yarın | Aynı gün keşif sözü verilmesin |
| Sabit çubuk eşiği | 760 px | Kart ızgarasının iki sütuna düştüğü genişlik |

## Testler

| Test | Ne doğrular |
|---|---|
| 390 px ürün sayfası | Çubuk görünür, içerik altta örtülmez, balon çubuğun üstünde, taşma yok |
| Renk değişimi | Çubuktaki WhatsApp linki yeni rengi içerir |
| Balon | Pencere açılır, odak girişe geçer, Esc kapatır, odak balona döner |
| Keşif formu | Boş ilçe ile gönderilemez; dolu formdan beklenen mesaj oluşur |
| `kesif.aktif = false` | Form ve keşif butonları gizlenir |
| Hazır mesajlar | Sayfadaki her WhatsApp linkinde "web siten" geçer |
| Ünite 1–2 testleri | Hâlâ geçer |
