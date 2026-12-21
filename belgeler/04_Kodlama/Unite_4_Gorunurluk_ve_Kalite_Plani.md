# Ünite 4 — Görünürlük ve Kalite (Plan)

**Tarih:** 21.12.2026 · **Dal:** `unite-4` · **Kaynak:** site incelemesinin "SEO ve paylaşım", "Performans ve erişilebilirlik", "Koyu tema", "Kod ve repo" ve "Düzen ve detaylar" bölümleri

Bu ünite dört işi bir araya getiriyor. Paylaşılan ürün linki ürünün adını ve fotoğrafını göstermeli, site arama motorunda mağaza olarak tanınmalı, ekran okuyucu ve klavyeyle kullanılabilmeli. Ayrıca bugüne kadar elle yapılan tarayıcı testleri depoya girecek ve her push'ta kendiliğinden çalışacak.

## Önce karar verilecekler

Her maddede bir önerilen seçenek var. Boş bıraktığın maddede önerileni uygularım. Cevabı kısaca yazabilirsin, örneğin `K1: A, K4: B, geri kalanlar önerilen`.

| # | Konu | Seçenekler | Önerilen |
|---|---|---|---|
| K1 | **Ürün linki önizlemesi.** WhatsApp ve Instagram link önizlemesi JavaScript çalıştırmaz. Bu yüzden bugün paylaşılan her ürün linki yalnız "Ürün — Altındağ" gösteriyor. | **A)** Küçük bir Node betiği her ürün için ayrı bir HTML sayfası üretir (`urun/kadife-fon.html` gibi). Her sayfanın kendi başlığı, açıklaması ve fotoğrafı olur. Betik `sitemap.xml` dosyasını da üretir. Üretilen dosyalar depoya girer, yayında derleme adımı olmaz. Katalog değişince betik bir kez çalıştırılır; değiştirmeyi unutursan test uyarır. **B)** Sayfa başlığını yalnız JavaScript ile değiştirmek. Google bunu görür, ama WhatsApp önizlemesi düzelmez. | **A**: sitenin asıl satış yolu WhatsApp'ta paylaşılan link |
| K2 | **Sitenin adresi.** Link önizlemesindeki fotoğraf, `canonical` ve `sitemap.xml` tam adres ister (`https://…`). | **A)** GitHub Pages açılır ve adres `config.js`'te `siteAdresi` alanına yazılır: `https://hamza-altindag.github.io/altindag/`. Alan adı alınınca yalnız bu satır değişir. README'nin en üstüne canlı demo linki konur. **B)** Alan adı gelene kadar tam adres isteyen etiketler eklenmez. | **A**. GitHub Pages'i açmak ayrı bir onay (O6), çünkü site herkese açık bir adreste yayına girer. Depo zaten açık. |
| K3 | **Koyu tema.** Bugün koyu temada footer ve duyuru şeridi krem rengine dönüyor, kart zeminleri parlıyor, koyu renk noktaları kayboluyor. | **A)** Onar: footer ve şerit temadan bağımsız sabit koyu renk alır, kart ve görsel zeminleri koyulaşır, renk noktalarına ince kenarlık eklenir, bütün yazılar 4,5:1 kontrastla kontrol edilir. **B)** Koyu temayı kapat. | **A**: gerçek fotoğraflar geldiği için koyu temanın tutmaması için bir neden kalmadı |
| K4 | **Depodaki testler.** | **A)** Playwright: sektörde en çok bilinen araç, portföyde tanınır. Yalnız npm paketi indirilir. Tarayıcı indirilmez, bilgisayardaki Chrome kullanılır. GitHub Actions her push'ta testleri çalıştırır. **B)** Bağımlılıksız Node betiği: bugün kullandığım test düzeneği temizlenip depoya alınır. Hiçbir şey indirilmez, ama standart bir araç değildir. | **A**. npm paketini indirmek ayrı bir onay (O7) |
| K5 | **Yazı tipleri.** Fontlar Google'ın sunucusundan geliyor, yani her ziyaretçinin IP adresi Google'a gidiyor. Ayrıca fontlar geç geldiği için sayfa kayıyor. | **A)** Playfair Display ve Inter'in yalnız Latin ve Türkçe karakterleri içeren `woff2` dosyaları `assets/fonts/` klasörüne konur (lisansları serbest kullanıma izin veriyor). Başlık fontu önden yüklenir. **B)** Google'da kalsın. | **A**. Dosyaları indirmek O7'ye dahil |
| K6 | **Kayan duyuru şeridi.** Telefonda durdurulamıyor ve okunması zor. | **A)** Kaymayan, kısa tek bir cümle. **B)** Kaymaya devam eder, yanına durdurma düğmesi eklenir. | **A** |
| K7 | **`GELISTIRME-GUNLUGU.md`.** Başkası için yazılmış bir rapor gibi okunuyor, bilgisayarındaki klasör yolunu ve başka bir projenin adını içeriyor. | **A)** Depodan çıkar. Aynı bilgiyi README ve `belgeler/` zaten veriyor. **B)** Birinci tekil şahısla yeniden yaz. | **A**. Dosya git geçmişinde kalır, yalnız güncel hâlden çıkar. |

### EK (21.12.2026): kararlar

K1, K3, K4, K5, K6 ve K7'de önerilen seçenek onaylandı. K2 beklemede: site şimdilik yayına alınmayacak. Bu yüzden:

- `config.js` içinde `siteAdresi` alanı boş kalır.
- Betik, adres boşken ürün sayfalarını yine üretir: her sayfanın kendi başlığı ve açıklaması olur. `og:image`, `canonical`, `og:url` ve `sitemap.xml` ise tam adres istediği için o zaman eklenmez.
- Adres girilip betik bir kez çalıştırılınca bunlar da üretilir. Testler iki durumu da dener.
- README'ye canlı demo linki yayına alınınca konur.

## Kapsam

| Konu | Değer | Karar |
|---|---|---|
| Ürün sayfaları | `urun/<ürün-adı>.html`: ürün adı ve türüyle başlık, ürüne özel açıklama, `og:image` (ürünün fotoğrafı), `canonical` | K1-A. Eski `urun.html?id=…` linkleri çalışmaya devam eder |
| Diğer sayfalar | Her sayfaya `og:image`, `canonical` ve şehirli başlık | Şehir `config.js`'ten gelir. Bugün değeri yer tutucu |
| Mağaza bilgisi | Ana sayfada `HomeGoodsStore` yapılandırılmış verisi: ad, adres, telefon, çalışma saatleri | Değerler `config.js`'ten üretilir. Elle iki yerde tutulmaz |
| `sitemap.xml`, `robots.txt` | Betikle üretilir. `robots.txt` site haritasını gösterir | — |
| Erişilebilirlik | Kart bağlantılarının adı ürün adı ve türüdür. Süs görselleri ekran okuyucudan gizlenir. Renk küçük görsellerinde seçili olan bildirilir. Duyuru şeridi kaymaz. Hareket azaltma tercihine uyulur | axe taramasında hata kalmamalı |
| Koyu tema | K3-A | — |
| Düzen | Ana sayfada sayaçtaki "4" rakamı kaymaz. Masaüstü ürün sayfasında görsel kaydırırken sabit kalır. Son bölüm ile footer arasındaki fazla boşluk kalkar. Telefonda ilk ekranda tek bir fotoğraf görünür | İncelemenin "Düzen ve detaylar" maddeleri |
| Düzen kayması | Menü ve kategori kartları için yer önceden ayrılır. Fontlar kendi sunucudan gelir | Ana sayfada CLS < 0,1 |
| İçerik | "100+ model" sayısı katalogdan otomatik hesaplanır. "Öne çıkan" rozeti yalnız vitrindeki 8 üründe görünür (bugün 26 üründe var) | Vitrin listesi `config.js`'te durur, mağaza sahibi değiştirebilir |
| Kod temizliği | `esc()` tek yerde tanımlanır (bugün 4 yerde). HTML'deki satır içi stiller sınıflara taşınır. Kaydırma animasyonunun 400 ms sonra hepsini açması düzeltilir | — |
| Testler | Ünite 1–3'te elle çalıştırılan 40 denetim depoya girer. Her push'ta GitHub Actions çalışır | K4 |
| Depo vitrini | README'nin en üstüne canlı demo linki konur. `GELISTIRME-GUNLUGU.md` depodan çıkar (K7) | — |

## Bu ünitede yok

- Gerçek mağaza bilgileri ve şehir adı. Bunları sen vereceksin. Gelince yalnız `config.js` değişir ve betik bir kez çalıştırılır.
- Çerezsiz analitik ve WhatsApp tıklama sayımı. Bir hesap açmak gerekiyor; mağaza sahibiyle konuşulduktan sonra yapılır.
- Fiyat bandı. Karar mağaza sahibinin.
- "Uygulamalarımız" galerisi, müşteri yorumları ve mağaza fotoğrafları. Gerçek fotoğraf gerekiyor.
- Alan adı ve kurumsal e-posta. Bunlar ücretli.

## Parçalar ve sıra

| # | Parça | Dosyalar | Bağlı olduğu |
|---|---|---|---|
| 1 | Kod temizliği: tek `esc()`, satır içi stiller, kaydırma animasyonu | `app.js`, `data.js`, `visuals.js`, `iletisim.html`, sayfalar, `style.css` | — |
| 2 | Erişilebilirlik ve duyuru şeridi | `catalog.js`, `visuals.js`, `app.js`, `style.css`, `config.js` | 1 |
| 3 | Düzen ayrıntıları ve düzen kayması | `style.css`, `index.html`, `catalog.js` | 1 |
| 4 | Yazı tipleri kendi sunucudan | `assets/fonts/`, `style.css`, sayfalar | O7 |
| 5 | Koyu tema | `style.css` | 2, 3 |
| 6 | İçerik: otomatik model sayısı, vitrin listesi ve rozet | `config.js`, `data.js`, `catalog.js`, `index.html` | — |
| 7 | Sayfa üretme betiği: ürün sayfaları, meta etiketleri, yapılandırılmış veri, `sitemap.xml`, `robots.txt` | `araclar/sayfalari-uret.mjs`, `urun/`, sayfalar, `config.js` | 6, O6 |
| 8 | Testler ve GitHub Actions | `tests/`, `package.json`, `.github/workflows/` | 1–7, O7 |
| 9 | README (canlı demo, testler), günlüğün çıkarılması, rapor | `README.md`, belgeler | 8 |

## Varsayılan değerler

| Alan | Değer | Neden |
|---|---|---|
| Ürün sayfası adı | Ürün kimliğindeki model adı, Türkçe karakterler sadeleştirilmiş (`kadife-fon`). Aynı ad iki kez çıkarsa tür adı eklenir | Okunaklı ve kalıcı adres |
| Önizleme görseli | Ürünün 1600 px fotoğrafı. Diğer sayfalarda ana sayfanın sahne fotoğrafı | WhatsApp en az 300 px ister; elimizdeki boyut yeterli |
| Vitrin | Bugün ana sayfada görünen 8 ürün | Görünen değişmez, rozet yalnız onlarda kalır |
| Duyuru şeridi | `config.js`'teki ilk cümle, kaymadan gösterilir | Mağaza sahibi tek satırı değiştirir |
| Düzen kayması hedefi | Bütün sayfalarda CLS < 0,1 | Google'ın "iyi" sınırı |
| Test tarayıcısı | Bilgisayardaki Chrome (`channel: "chrome"`) | Tarayıcı indirilmez |

## Testler

| Test | Ne doğrular |
|---|---|
| Ünite 1–3 denetimleri (40 adet) | Depoda ve GitHub Actions'ta geçer |
| Ürün sayfası dosyaları | 111 ürünün her biri için bir sayfa var. Her sayfada başlık, açıklama, `og:image` ve `canonical` dolu. Görsel dosyaları gerçekten var |
| Güncellik | Betik yeniden çalıştırılınca depodaki dosyalarla fark çıkmaz. Katalog değişip betik çalıştırılmazsa test kırmızı yanar |
| Yapılandırılmış veri | JSON olarak okunuyor. Adres, telefon ve saatler `config.js` ile aynı |
| axe taraması | 9 sayfada, açık ve koyu temada erişilebilirlik hatası yok |
| Koyu tema | Footer ve şerit koyu. Butonlarda ve yazılarda kontrast ≥ 4,5:1 |
| Klavye | Kartlar, renk düğmeleri ve görünüm düğmeleri Tab ile seçilip Enter ile çalışıyor |
| Düzen kayması | Ana sayfa ve ürün sayfasında CLS < 0,1 |
| 390 px | Hiçbir sayfada yatay taşma yok |
