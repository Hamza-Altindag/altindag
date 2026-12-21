# Ünite 4 — Görünürlük ve Kalite (Rapor)

**Tarih:** 21.12.2026 · **Dal:** `unite-4` · **Plan:** [Unite_4_Gorunurluk_ve_Kalite_Plani.md](Unite_4_Gorunurluk_ve_Kalite_Plani.md)

Kararlar: K1, K3, K4, K5, K6 ve K7'de önerilen seçenek uygulandı. K2 (yayın adresi) beklemede olduğu için site yayına alınmadı; `config.js → siteAdresi` boş.

## Ne yapıldı

| Parça | Sonuç | Dosyalar |
|---|---|---|
| 1. Kod temizliği | `esc()` artık yalnız `data.js`'te tanımlı (önce 4 yerdeydi). HTML'deki satır içi stiller adlandırılmış sınıflara taşındı. Kaydırınca beliren bölümleri 400 ms ve 1,5 sn sonra zorla açan zamanlayıcılar kaldırıldı; yazdırma için açma korundu | `data.js`, `visuals.js`, `app.js`, `iletisim.html`, sayfalar, `style.css` |
| 2. Erişilebilirlik | Duyuru şeridi kaymıyor, tek cümle (K6). Her sayfada "İçeriğe geç" bağlantısı. Başlık sırası düzeldi (footer başlıkları h2, ürün sayfasında "Özellikler" h2, katalogda kartların üstünde gizli h2). Renk düğmeleri ve küçük görsellerde seçili durum `aria-pressed` ile bildiriliyor, renk adı `aria-live` ile okunuyor. Kartta görsel bağlantısı sekme sırasından çıktı, ad bağlantısı kaldı; kalp düğmesinin adı "Ürün adı: ilgilendiklerime ekle" | `app.js`, `catalog.js`, `style.css`, sayfalar |
| 3. Düzen ve kayma | Menü ve duyuru için yer önceden ayrılıyor; ana sayfada açılıştaki kayma (CLS) 0,49'dan 0'a indi. Sayaç rakamları aynı hizada. Telefonda ilk ekranda tek fotoğraf. Masaüstü ürün sayfasında görsel kaydırırken sabit. Son bölüm ile footer arasındaki fazla boşluk kalktı | `style.css`, `index.html`, `catalog.js` |
| 4. Yazı tipleri | Playfair Display ve Inter, Latin ve Türkçe karakterli 4 `woff2` dosyası (toplam 189 KB) `assets/fonts/` klasöründe, OFL lisanslarıyla. Google bağlantıları kaldırıldı; ziyaretçinin IP adresi artık Google'a gitmiyor (K5) | `assets/fonts/`, `style.css`, sayfalar |
| 5. Koyu tema | Footer, duyuru şeridi ve hızlı yardım başlığı iki temada da koyu. Renk noktalarının koyu zeminde görünen ince kenarı var. Sayaç rozetinin yazısı koyu temada okunuyor (K3) | `style.css` |
| 6. İçerik | Ana sayfadaki "4 kategori / 26 tür / 111 model" katalogdan hesaplanıyor. Vitrin listesi (8 ürün) `config.js → vitrin` alanında; "Öne çıkan" rozeti yalnız bu ürünlerde (önce 26 üründe vardı). Liste boşsa ya da tarayıcıda eski `config.js` kalmışsa her kategoriden ilk iki ürün gösterilir | `config.js`, `catalog.js`, `index.html` |
| 7. Sayfa üretme betiği | `npm run sayfalar` her ürün için `urun/<model-adı>.html` üretir (111 sayfa). Her sayfanın kendi başlığı ve açıklaması HTML'in içinde; link WhatsApp'ta paylaşılınca önizlemede ürünün adı çıkar. Sabit sayfaların başlık blokları, ana sayfadaki mağaza bilgisi (schema.org `HomeGoodsStore`: ad, adres, telefon, saatler) ve `robots.txt` aynı betikten gelir. Site adresi girilince link önizleme görseli, `canonical`, `og:url` ve `sitemap.xml` de üretilir. Kartlar yeni sayfalara gider; eski `urun.html?id=` adresleri çalışır; sayfası henüz üretilmemiş bir ürün 404 sayfasından dinamik ürün sayfasına yönlenir (K1) | `araclar/sayfalari-uret.mjs`, `urun/`, sayfalar, `data.js`, `catalog.js`, `app.js`, `404.html`, `config.js` |
| 8. Testler ve GitHub Actions | Ünite 1–3'te elle çalıştırılan kontroller ve bu ünitenin yenileri Playwright testi oldu (K4). Testler kurulu Chrome'u kullanır, tarayıcı indirmez. `araclar/sunucu.mjs` bağımlılıksız yerel sunucu. GitHub Actions her push'ta ve PR'da önce sayfaların güncelliğini, sonra tarayıcı testlerini çalıştırır | `tests/`, `playwright.config.mjs`, `package.json`, `araclar/sunucu.mjs`, `.github/workflows/testler.yml` |
| 9. README ve günlük | README yeniden düzenlendi: ünite tablosu, depo yapısı, çalıştırma, sayfa üretme, mimari, testler, yayınlama adımları. Ekran görüntüleri yenilendi. `GELISTIRME-GUNLUGU.md` depodan çıkarıldı, git geçmişinde duruyor (K7) | `README.md`, `docs/ekran-goruntuleri/` |

## Testler

Yerelde ve GitHub Actions'ta (Ubuntu, Chrome) çalıştırıldı. **126 / 126 geçti.**

| Grup | Adet | Ne doğrular |
|---|---|---|
| Davranış kontrolleri | 66 | Ünite 1–3 kontrolleri (ölçü yardımcısı, hızlı yardım, WhatsApp mesajları, keşif formu, görseller ve renk önizleme, telefon düzeni) ve bu ünitenin vitrin ve ürün sayfası yolu kontrolleri |
| axe taraması | 22 | 11 sayfa (dolu favori listesi ve üretilmiş ürün sayfası dahil), açık ve koyu tema; WCAG 2.1 A/AA ve iyi uygulamalar. Hata yok |
| Klavye | 4 | Kart adına Tab ile gelinip Enter ile ürün sayfası açılıyor; renk ve görünüm düğmeleri Enter ile çalışıyor ve seçili durumu değişiyor; "İçeriğe geç" odağı ana içeriğe taşıyor |
| Koyu tema | 3 | Ana sayfa, ürün sayfası, iletişim: footer ve şerit koyu, görünen bütün yazılarda kontrast ≥ 4,5:1 |
| Düzen kayması | 12 | 6 sayfa, 1280 ve 390 px: CLS < 0,1. Ölçülen değerlerin hepsi 0 |
| 390 px | 11 | Hiçbir sayfada yatay taşma yok |
| Sayfa üretme | 8 | Duyuru şeridi her sayfada HTML'e hazır yazılı; 111 sayfanın her biri var, başlık ve açıklama dolu (açıklama ≤ 160 karakter); depodaki dosyalar betiğin çıktısıyla aynı; bilgi değişip betik çalıştırılmazsa test kırmızı yanıyor; adres boşken tam adres isteyen etiket yok; adres girilince her ürünün `canonical` ve önizleme görseli var ve görsel dosyası gerçekten var; yanlış biçimli adres açık bir hatayla duruyor; mağaza bilgisi `config.js` ile aynı |

Ölçümler:

| Ölçüm | Önce | Sonra |
|---|---|---|
| Ana sayfa CLS (1280 px) | 0,487 | 0 |
| Diğer sayfalar CLS (1280 px) | 0,08 – 0,16 | 0 |
| axe hataları | başlık sırası, bölge dışı duyuru, koyu temada kontrast | 0 |
| Google'a giden istek | 2 (font CSS ve dosyaları) | 0 |
| "Öne çıkan" rozeti | 26 ürün | 8 ürün |

## EK (21.12.2026): PR sırasında GitHub Actions'ta bulunan kaymalar

PR açılınca Linux'taki testlerde telefon genişliğinde iki kez düzen kayması yakalandı (iletişim 0,108; ana sayfa 0,184). Windows'ta hiç görünmüyordu. İki ayrı sebep çıktı, ikisi de düzeltildi:

| Sebep | Düzeltme |
|---|---|
| Duyuru şeridi JavaScript ile dolduruluyordu. Telefonda metin iki satıra sarıldığı için, betik sayfa ilk çizildikten sonra çalışınca şerit büyüyor ve içerik 19 px aşağı itiliyordu | Sayfa üretme betiği şerit metnini HTML'e hazır yazıyor. `app.js` aynı metni yine yazar; şerit kapatılınca `hidden` gelir. Test: `uretim.spec.mjs` |
| Yazı tipi gelene kadar kullanılan yedek yazı tipi (Linux'ta geniş bir yazı tipi) Inter ve Playfair'den farklı yer kaplıyordu; font gelince satırlar yeniden diziliyordu | Ölçeklenmiş yedek yazı tipleri: Arial ve Times New Roman (Linux'ta aynı ölçülerdeki Liberation yazı tipleri) `size-adjust` ve `ascent-override` ile Inter ve Playfair'in kapladığı yere ayarlandı. Font engellendiğinde ve yüklendiğinde ilk ekrandaki öğelerin konumu 8 sayfada aynı (önce iletişimde 62 px fark vardı) |

Kayma testi artık kalırsa hangi öğenin ne kadar kaydığını hata mesajına yazıyor.

## Plandan farklar

- **Link önizleme görseli 640 px.** Planda 1600 px yazıyordu. Büyük fotoğraflar 624 KB'a kadar çıkıyor; WhatsApp yaklaşık 300 KB üstündeki görsellerde önizleme göstermeyebiliyor. 640 px sürümler en fazla 121 KB ve WhatsApp'ın istediği en küçük boyutun (300 px) üstünde.
- **Şehirli başlık.** Başlıklara konum eklenmesi hazır (`config.js → konum`), ama şehir ve ilçe boş olduğu için bugün eklenmiyor.
- **Canlı demo linki** README'ye konmadı (K2 beklemede).
- **Hero görseli.** Ana sayfanın ilk sahne görseli kadife fon yerine tül oldu; telefonda hemen altındaki "Perde" kategori kartıyla aynı fotoğraf tekrar etmesin diye.
- **Kartlarda bağlantı adı.** Kart bağlantısının adı ürün adı; tür bilgisi kartta görünür metin olarak duruyor.
- **`@axe-core/playwright` paketi** de kuruldu. O7 Playwright'ı adıyla anıyordu; axe taraması onaylı planın test tablosunda olduğu için onunla birlikte kuruldu.
- **Commit düzeni.** Yazı tipi dosyaları yanlışlıkla 3. parçanın (düzen) commit'ine girdi; 4. parçanın commit'i yalnız CSS ve sayfa değişikliklerini içeriyor.

## Bilinen sorunlar / sonraki işler

- **Gerçek mağaza bilgileri yok.** WhatsApp numarası, telefon, adres, harita, şehir ve ilçe `config.js`'e girilip `npm run sayfalar` çalıştırılmalı.
- **Doğrulanmamış iddialar:** "Ücretsiz keşif", "montaj" ve "1998'den beri" mağaza sahibiyle doğrulanmalı.
- **Yayın (K2, O6).** Adres belli olunca `siteAdresi` girilir, betik çalıştırılır; önizleme görseli, `canonical` ve site haritası kendiliğinden eklenir.
- **Kataloğa ürün eklenince** betiği çalıştırmak gerekiyor. Unutulursa site çalışmaya devam eder (yeni ürün dinamik sayfada açılır), ama ürünün kendi sayfası ve önizlemesi olmaz; GitHub Actions bunu kırmızıyla bildirir.
- **JavaScript'in geç çalıştığı yavaş telefonlarda** başlık, altbilgi ve iletişim bilgileri sonradan dolduğu için hâlâ kayma olabilir (betik yapay olarak 600 ms geciktirilince iletişimde 0,08, ana sayfada 0,27 ölçüldü). Kalıcı çözüm bu parçaların da HTML'e hazır yazılması; sonraki bir ünitenin işi.
- Renk önizlemede bazı kumaş dokularının (örneğin kadife) bir kısmı düz renk görünüyor; doku fotoğrafının kendisinden kaynaklanıyor. Gerçek mağaza fotoğrafları gelince ortadan kalkar.
