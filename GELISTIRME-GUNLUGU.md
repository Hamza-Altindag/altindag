# Altındağ — Dijital Mağaza Sitesi · Geliştirme Günlüğü

Bu dosya, sitenin her geliştirme aşamasında ne yapıldığını, neden yapıldığını ve
nasıl kullanılacağını açıklar. En yeni aşama en üsttedir.

---

## Proje Özeti

**Amaç:** Altındağ mağazasını dijitalleştirmek. Klasik e-ticaret (sepet/ödeme) *değil*;
mağazanın ürün dünyasını her yerden, her zaman, telefondan rahatça gezilebilen bir
**dijital vitrin**. Fiyat için müşteri WhatsApp'tan bilgi alır.

**Karar verilen yapı (kullanıcı onayı ile):**

| Konu | Karar |
|------|-------|
| Teknoloji | Statik site (HTML + CSS + saf JavaScript). Build adımı yok, her ücretsiz hosting'e atılır. |
| Ürün görselleri | Şimdilik kod ile üretilen (SVG) görseller — her renk gerçekten farklı görünür. Sonradan gerçek fotoğrafla değiştirilebilir. |
| Chatbot | Önce kural tabanlı rehber; altyapı ileride yapay zekâ eklenecek şekilde ayrık. |
| "Bilgi Al" | WhatsApp'a, ürün adı önceden yazılı mesajla yönlendirir. |
| İletişim bilgileri | `assets/js/config.js` içinde placeholder — mağaza sahibi tek dosyadan değiştirir. |
| Katalog derinliği | Her ürün türünde 4–5 model, her modelde 5 farklı renk. |
| Ekstra özellikler | Oda simülasyonu (canlı renk önizleme), Favoriler / "İlgilendiklerim", Ölçü & fiyat-bilgi yardımcısı, ana sayfada kampanya/vitrin şeridi. |

**Kategoriler ve türler:**

- **Perde:** Tül, Güneşlik, Fon, Zebra, Stor, Cam Balkon, Rustik
- **Halı:** Kışlık, Yazlık, Mevsimlik, Hazır 6 m², Yatak Odası Halıları
- **Züccaciye:** Çaydanlık, Bardak, Fincan Takımı, Bıçak, Tencere-Tava
- **Ev Tekstili:** Havlu, Bornoz Takımı, Yatak Örtüsü, Koltuk Örtüsü, Halı Örtüsü, Nevresim, Nevresim Takımı, Battaniye, Yorgan

---

## AŞAMA 0 — Planlama ve iskelet (TAMAM)

**Ne yapıldı**
- Kullanıcı ile kapsam netleştirildi (yukarıdaki karar tablosu).
- Site `/home/hamo_21/altindag/` altında, mevcut belediye projesinden ayrı kuruldu.
- Klasör yapısı oluşturuldu:

```
altindag/
├── index.html            → Ana sayfa (vitrin, kampanya şeridi, kategoriler)
├── urunler.html          → 4 ana kategori
├── katalog.html          → Tür listesi ve model listesi (?kat=&tur=)
├── urun.html             → Ürün detay (renkler, oda simülasyonu, Bilgi Al)
├── favoriler.html        → İlgilendiklerim listesi
├── hakkimizda.html       → Mağaza tanıtımı
├── iletisim.html         → İletişim bilgileri + harita/form alanı
├── GELISTIRME-GUNLUGU.md → bu dosya
├── README.md             → kısa kullanım / yayınlama notu
└── assets/
    ├── css/style.css
    └── js/
        ├── config.js     → mağaza bilgileri (TEK düzenleme noktası)
        ├── data.js       → tüm ürün kataloğu (üretici fonksiyon)
        ├── visuals.js    → SVG ürün görseli + oda sahnesi üretimi
        ├── app.js        → ortak: menü, footer, favoriler, tema
        ├── catalog.js    → katalog & ürün sayfası mantığı + ölçü yardımcısı
        └── chatbot.js    → kural tabanlı rehber sohbet
```
(Not: `room.js` ayrı dosya olarak planlanmıştı; oda simülasyonu `visuals.js`,
ölçü yardımcısı `catalog.js` içine alındı — gereksiz dosya oluşmasın diye.)

---

## AŞAMA 1 — Ortak altyapı (TAMAM · 2026-09-08)

**Ne yapıldı**

1. **`assets/js/config.js`** — Mağazanın TEK düzenleme noktası. Marka, slogan,
   WhatsApp numarası, telefon, e-posta, adres, çalışma saatleri, sosyal medya,
   duyuru şeridi metni, "Bilgi Al" WhatsApp mesaj şablonu ve ileride eklenecek
   yapay zekâ chatbot ayarı. Şu an hepsi **placeholder** — sahibi buradan değiştirir.

2. **`assets/js/data.js`** — Ürün kataloğu.
   - 38 renklik isimli palet (Kar Beyazı, Antrasit, Bordo, Petrol Mavisi…).
   - 4 kategori → 26 tür → **111 model**, her modelde tam **5 farklı renk** = **555 varyasyon**.
   - Her model açılışta otomatik olarak: benzersiz `id`, kategoriye özel
     **açıklama metni**, **özellik tablosu** (malzeme, ışık geçirgenliği, ölçü,
     montaj, bakım…), ölçü tipi ve görsel tipi ile "genişletiliyor".
   - Gerçek fotoğraf eklemek için modele `foto: [...]` yazmak yeterli olacak şekilde kurgulandı.

3. **`assets/js/visuals.js`** — Görsel üreteci (kod ile SVG).
   - Renk değişince görsel **gerçekten** değişir: taban rengi + ondan türetilen
     gölge/ışık tonları.
   - Ürün tipine göre farklı çizim: dökümlü perde (tül/fon/güneşlik, pencere sahnesiyle),
     zebra şeritleri, stor, plise cam balkon, rustik boru+halka, halı (düz/klasik/peluş
     + perspektifli oda görünümü), çaydanlık/bardak/fincan/bıçak/tencere siluetleri,
     katlı havlu ve yatak/örtü kompozisyonları.
   - Fareyle üstüne gelince "parıltı" animasyonu; her SVG'nin id'leri benzersiz.

4. **`assets/css/style.css`** — Mobil öncelikli tasarım.
   - Sıcak "ev dokusu" paleti: kum/kâğıt zemin, mürekkep koyusu, **altın** vurgu, toprak kırmızısı.
   - Açık/koyu tema desteği (cihaz ayarına göre).
   - Yapışkan üst menü + mobilde tam ekran açılır menü, ürünler için mega-menü.
   - Kart ızgaraları, ürün detay düzeni, renk noktaları, chatbot penceresi,
     footer, kayan duyuru şeridi, "reduced motion" desteği.
   - Başlıklar için Playfair Display, metin için Inter (Google Fonts; internet
     yoksa Georgia/sistem fontuna düşer).

5. **`assets/js/app.js`** — Ortak katman.
   - Üst menü ve footer'ı her sayfaya JS ile basar (tek kaynaktan yönetim).
   - Mobil menü aç/kapa, aktif sayfa vurgusu.
   - **Favoriler ("İlgilendiklerim")** — `localStorage`'da saklanır, menüde sayaç rozeti.
   - `ALTINDAG.wa()` — WhatsApp linki üretici; `bilgiAlLink()` — ürün + renk bilgisini
     mesaja gömer.
   - Scroll ile beliren animasyonlar.

**Test edildi (taşınabilir Node + jsdom ile):**
- 6 JS dosyası sözdizimi ✓
- Katalog genişletme: 111 ürün, 555 varyasyon, hepsi benzersiz id ✓
- 555 varyasyonun tümü için görsel üretimi: **0 hata** ✓
- Bulunan ve düzeltilen hata: `esc` yardımcı fonksiyonu yükleme sırası yüzünden
  bazı sayfalarda tanımsız kalıyordu → `data.js` içine erkenden taşındı.

---

## AŞAMA 2 — Sayfalar (TAMAM · 2026-09-08)

**Ne yapıldı** — 7 HTML sayfası:

| Sayfa | İçerik |
|-------|--------|
| `index.html` | Hero, kayan duyuru şeridi, 4 kategori kartı, 8'li öne çıkan vitrin, "3 adımda bilgi al", chatbot çağrısı |
| `urunler.html` | 4 ana kategori (büyük görselli kart) + öne çıkan modeller |
| `katalog.html` | `?kat=` ve `?tur=` parametreleriyle: tür çubuğu + model ızgarası (her modelde 5 renk önizleme) |
| `urun.html` | `?id=` ile ürün detayı: canlı renk önizleme, **oda görünümü / yakın çekim** geçişi, renk küçük görselleri, açıklama, **özellik tablosu**, **"Bu ürün için fiyat bilgisi al"** (WhatsApp), telefonla ara, favoriye ekle, **ölçü & fiyat-bilgi yardımcısı** (perde: kumaş metresi; halı: uygun boy önerisi; züccaciye: kişi→set; tekstil: yatak ölçüsü), benzer modeller |
| `favoriler.html` | İlgilenilen ürünler; **"Hepsini tek WhatsApp mesajıyla sor"**; listeyi temizle |
| `hakkimizda.html` | Mağaza hikâyesi, değerler, hizmetler (ücretsiz keşif, montaj, çeyiz) |
| `iletisim.html` | config'ten gelen tüm iletişim bilgileri, çalışma saatleri, sosyal medya, harita alanı (config'e embed linki eklenince görünür), WhatsApp/telefon butonları |

**Chatbot (`chatbot.js`)** her sayfada sağ altta:
- Ana menü: "Nasıl ölçü alınır?", Perde / Halı / Ev tekstili / Züccaciye modelleri,
  Hakkımızda, İletişim.
- "Nasıl ölçü alınır?" → perde / halı / yatak örtüsü için adım adım anlatım + ilgili
  modellere ve WhatsApp keşif randevusuna yönlendirme.
- Model seçenekleri → doğrudan `katalog.html?kat=…&tur=…` sayfasına hızlı gidiş.
- Serbest yazı: anahtar kelime eşleştirme ("zebra", "adres", "fiyat", "ölçü"…).
- "Fiyat" sorulursa → WhatsApp'a yönlendirir.
- Yapay zekâ için hazır kanca: `config.js`'te `chatbotAI.aktif = true` + endpoint.

**Test edildi (jsdom ile):** 7 sayfanın tümü hatasız yükleniyor; menü/footer/chatbot
biniyor; renk değiştirme, favori ekleme (localStorage + rozet), ölçü hesaplama,
chatbot menü akışı ve serbest metin yönlendirmesi çalışıyor ✓

---

## AŞAMA 3 — Tarayıcıda görsel gözden geçirme + düzeltmeler (TAMAM · 2026-09-08)

Gerçek tarayıcıda (headless Chrome) masaüstü ve mobil ekran görüntüleri alınıp
tek tek incelendi. Bulunan sorunlar giderildi:

| Sorun | Çözüm |
|------|-------|
| **Scroll animasyonu içeriği gizli bırakabiliyordu** (gözlemci geç/çalışmazsa boş sayfa) | Animasyon artık yalnızca `html.js` sınıfı varken devrede; `load` + 1,5 sn emniyet zaman aşımı + `beforeprint` ile içerik her hâlükârda görünür |
| **Duyuru şeridi kayarken sağ taraf boş kalıyordu** | Metin iki kopya hâlinde basılıp `-50%` kaydırılıyor → kesintisiz döngü; fareyle üzerine gelince durur |
| **Mobil menü kapalıyken alt kısmı ekranda görünüyordu** | Menü artık `visibility/opacity` ile tam gizleniyor (kayma payına güvenilmiyor) |
| **Kategori kartı görselleri fazla soluktu** | Kategori kartlarına elle seçilmiş canlı ürün+renk (lacivert fon, bordo halı, bordo tencere, orman yeşili örtü); degrade örtü koyulaştırıldı |
| **Açık renkli halılar zeminle kayboluyordu** | Halı görselinde zemin paletten bağımsız orta-ton taupe yapıldı + halıya dış çerçeve + degrade |
| **Ana sayfa hero'nun sağ tarafı bomboştu** | Sağa 3 ürünün yelpaze kolajı + "4 kategori / 26 tür / 100+ model" sayaç şeridi eklendi |
| **Chatbot seçenekleri sohbeti sıkıştırıyordu** | Seçenek butonları artık sohbet akışının içinde (kaydırılabilir), sabit alan kaldırıldı |
| Mobilde "Ürünler" alt menüsü hep açıktı, menü çok uzundu | Mobilde "Ürünler" başlığına dokununca açılıp kapanan akordeon yapıldı |

**Ek dosyalar:** `assets/favicon.svg` (altın dağ amblemi), `404.html`,
`robots.txt`. Tüm sayfalara favicon + `theme-color` eklendi.

**Otomatik test (Node 20 + jsdom):** 8 sayfa (404 dahil) hatasız yükleniyor;
menü/footer/duyuru/chatbot biniyor; renk değiştirme, favori, ölçü hesap, chatbot
menü akışı ve serbest metin çalışıyor. 6 JS dosyası + görsel üretimi (555
varyasyon) hatasız.

---

## Sıradaki adımlar (henüz YAPILMADI)

- [ ] Mağazanın gerçek bilgilerini `config.js`'e girmek (WhatsApp no, adres, saat, Instagram, harita).
- [ ] Gerçek ürün fotoğrafları (hazır olduğunda modele `foto: [...]` eklenerek).
- [ ] Tarayıcıda gerçek cihazlarda görsel gözden geçirme ve ince ayar.
- [ ] `favicon`, `og:image` (sosyal paylaşım görseli), `sitemap.xml`.
- [ ] Yayınlama: Netlify / GitHub Pages / Vercel'e sürükle-bırak.
- [ ] (İsteğe bağlı) İletişim formu için Formspree bağlanması.
- [ ] (İleride) Yapay zekâ chatbot backend'i.
