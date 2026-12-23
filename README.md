# Altındağ — Dijital Mağaza Sitesi

> Altındağ mağazasının dijital vitrini: perde, halı, züccaciye ve ev tekstili ürünlerini telefondan ya da bilgisayardan gezmek, renkleri denemek, beğenilenleri listeleyip **WhatsApp'tan fiyat sormak** için.

**Durum:** Ünite 5 onay bekliyor, site yayında değil · **Platform:** web, statik site · **Teknoloji:** HTML, CSS, JavaScript · Testler: Node, Playwright

Klasik e-ticaret **değildir**: sepet ve ödeme yoktur. Amaç mağazayı tanıtmak ve müşteriyi WhatsApp'a, telefona ya da mağazaya getirmektir.

![Ana sayfa](docs/ekran-goruntuleri/ana-sayfa.png)

| Ürün sayfası (renk önizleme) | Katalog | Telefon |
| --- | --- | --- |
| ![Ürün sayfası](docs/ekran-goruntuleri/urun-detay.png) | ![Katalog](docs/ekran-goruntuleri/katalog.png) | ![Telefon](docs/ekran-goruntuleri/mobil.jpg) |

## İçindekiler

- [Özellikler](#özellikler)
- [Geliştirme durumu](#geliştirme-durumu)
- [Depo yapısı](#depo-yapısı)
- [Çalıştırma](#çalıştırma)
- [Mağaza bilgilerini ve ürünleri güncelleme](#mağaza-bilgilerini-ve-ürünleri-güncelleme)
- [Mimari](#mimari)
- [Testler](#testler)
- [Yayınlama](#yayınlama)
- [Çalışma düzeni](#çalışma-düzeni)
- [Belgeler](#belgeler)

## Özellikler

- **4 kategori, 26 ürün türü, 111 model**, her model 5 renkte. Sayılar katalogdan hesaplanır.
- **Her ürünün kendi sayfası** (`urun/kadife-fon.html` gibi). Başlığı ve açıklaması HTML'in içinde hazırdır; link WhatsApp'ta paylaşılınca önizleme ürünün adıyla çıkar.
- **Fotoğraf ve renk önizleme:** her türün örnek fotoğrafı var. Kumaş, halı ve tekstilde seçilen renk kumaş dokusuna anında uygulanır.
- **İlgilendiklerim:** beğenilen ürünler ve renkleri tarayıcıda saklanır, tek mesajla (isteğe bağlı ilçeyle) WhatsApp'tan sorulur.
- **Telefonda kısa yol:** başlıkta WhatsApp simgesi, ürün sayfasında sabit "WhatsApp'tan fiyat al / Ara" çubuğu.
- **Ücretsiz keşif formu:** ilçe, ürün, gün ve saat seçilir. Sunucu yok; bilgiler hazır bir WhatsApp mesajına dönüşür ve sitede saklanmaz.
- **Ölçü yardımcısı:** ürün türüne göre değişir. Pileli perdede kumaş metresi, stor ve zebrada m², halıda uygun boy, takımda adet; seçilen renkle birlikte WhatsApp mesajına yazılır.
- **Hızlı yardım:** sağ alttaki yeşil düğme. En üstte WhatsApp, altında sık sorulanlar. Mağazanın kuralını bilmediği konuda (kargo, taksit, iade) cevap uydurmaz, konusu yazılı WhatsApp mesajı açar.
- **Sayılabilir mesajlar:** her hazır mesajda "web siteniz" ifadesi geçer; mağaza siteden gelen sohbetleri ayırabilir.
- **Erişilebilirlik:** klavyeyle tam kullanım, "İçeriğe geç" bağlantısı, ekran okuyucu etiketleri, açık ve koyu temada WCAG 2.1 AA kontrastı.
- **Hızlı ve sabit açılış:** yazı tipleri siteyle birlikte gelir (Google'a istek yok), sayfa açılırken içerik yerinden kaymaz.
- **Güvenlik:** her sayfada içerik güvenlik politikası (CSP); tarayıcı yalnız sitenin kendi betiklerini çalıştırır. Ziyaretçi bilgisi toplanmaz, hiçbir yere gönderilmez.
- **Build adımı yok:** saf HTML, CSS ve JavaScript; her statik hosting'de çalışır.

## Geliştirme durumu

| Ünite | Konu | Durum | Sürüm |
|---|---|---|---|
| 1 | Hata düzeltmeleri | ✅ | `v0.2-unite1` |
| 2 | Gerçek fotoğraflar ve renk önizleme | ✅ | `v0.3-unite2` |
| 3 | WhatsApp yolu: mesajlar, keşif formu, telefonda kısa yol | ✅ | `v0.4-unite3` |
| 4 | Görünürlük ve kalite: ürün sayfaları, erişilebilirlik, yazı tipleri, koyu tema, testler | ✅ | `v0.5-unite4` |
| 5 | Güvenlik ve hatalar: 404 yönlendirmesi, CSP, yerel sunucu, favoriler, ölçü yardımcısı, hızlı yardım | ⏳ onay bekliyor | — |

## Depo yapısı

```text
altindag/
├── index.html, urunler.html, katalog.html, urun.html,
│   favoriler.html, hakkimizda.html, iletisim.html, 404.html
├── urun/                 → 111 ürün sayfası (üretilir, elle düzenlenmez)
├── assets/
│   ├── css/style.css
│   ├── fonts/            → Playfair Display ve Inter (woff2, OFL lisansları yanında)
│   ├── img/urunler/      → ürün ve kumaş fotoğrafları, KAYNAKLAR.md
│   └── js/
│       ├── config.js     → mağaza bilgileri, vitrin listesi, site adresi (tek düzenleme noktası)
│       ├── data.js       → ürün kataloğu
│       ├── visuals.js    → ürün fotoğrafları ve renk önizleme
│       ├── catalog.js    → katalog, ürün sayfası, ölçü yardımcısı
│       ├── chatbot.js    → hızlı yardım penceresi
│       ├── kesif.js      → ücretsiz keşif formu (iletişim sayfası)
│       ├── app.js        → menü, altbilgi, duyuru, favoriler
│       └── anasayfa.js, iletisim.js, hakkimizda.js, bulunamadi.js
│                         → yalnız o sayfada çalışan kısa betikler (bulunamadi.js: 404)
├── araclar/
│   ├── sayfalari-uret.mjs → ürün sayfaları, başlık etiketleri, robots.txt, sitemap.xml
│   └── sunucu.mjs         → bağımlılıksız yerel sunucu (testler de kullanır)
├── tests/
│   ├── kontroller/       → davranış kontrolleri (ölçü, mesaj, keşif, görseller, …)
│   ├── kontroller.spec.mjs, guvenlik.spec.mjs, kalite.spec.mjs,
│   │   erisilebilirlik.spec.mjs, ayarlar.spec.mjs, favoriler.spec.mjs, uretim.spec.mjs
│   └── yardimci.mjs
├── belgeler/04_Kodlama/  → ünite planları ve raporları
├── docs/ekran-goruntuleri/
├── .github/workflows/testler.yml
├── package.json, playwright.config.mjs
└── robots.txt
```

## Çalıştırma

Site statiktir; herhangi bir yerel sunucu yeter.

Node kuruluysa (önerilen; eksik sayfada 404 sayfasını da doğru gösterir):

```bash
npm run sunucu        # http://localhost:8080
```

Sunucu yalnız kendi bilgisayarınızdan açılır ve yalnız sitenin dosyalarını verir. Siteyi aynı ağdaki bir telefonda denemek için:

```bash
npm run sunucu -- --ag
```

Python ile:

```bash
python -m http.server 8080 --bind 127.0.0.1
```

Sonra tarayıcıda <http://localhost:8080> adresini açın.

## Mağaza bilgilerini ve ürünleri güncelleme

**Mağaza bilgileri:** tek dosya, `assets/js/config.js`. WhatsApp numarası, telefon, adres, çalışma saatleri, Instagram, duyuru metni, harita bağlantısı, hazır mesaj şablonları, keşif ayarları (`kesif.aktif: false` yapılıp sayfalar yeniden üretilince form, düğmeler, duyuru ve ürün metinlerindeki bütün keşif yazıları kalkar) ve ana sayfa vitrini (`vitrin`: 8 ürün kimliği) buradadır.

**Ürün ya da renk eklemek:** `assets/js/data.js` içindeki `KATALOG` nesnesi. Her model:

```js
mk("Model Adı", "tarz açıklaması", "malzeme", "renk1", "renk2", "renk3", "renk4", "renk5")
```

Renk anahtarları dosyanın başındaki `P` paletinde tanımlıdır. Türünün ölçü bilgisi uymayan bir model `ek(...)` ile sarılır; örneğin yalnız tek kişilik bir battaniye: `ek(mk("…"), { kisi: "tek" })`.

**Katalog ya da mağaza bilgisi değişince** ürün sayfalarını yeniden üretin:

```bash
npm run sayfalar
```

Unutulursa site yine çalışır (yeni ürün dinamik sayfada açılır), ama testler "sayfalar güncel değil" diye uyarır.

**Fotoğraflar:** şu anki fotoğraflar temsilidir (Unsplash Lisansı, kaynaklar `assets/img/urunler/KAYNAKLAR.md`) ve sitede "Temsili görsel" notuyla gösterilir. Her fotoğrafın iki boyutu vardır: `ad.jpg` (1600 px, ürün sayfası) ve `ad-k.jpg` (640 px, kartlar ve link önizlemesi). Mağazanın kendi fotoğrafını eklemek için dosyaları `assets/img/` altına koyup modele renk sırasıyla `foto: ["assets/img/xxx-bordo.jpg", …]` alanını ekleyin.

## Mimari

- **Sayfalar ortak bir iskeleti paylaşır.** Başlık, menü, altbilgi, duyuru ve hızlı yardım `app.js` tarafından her sayfaya yerleştirilir. Betikler sırayla yüklenir: `config.js → data.js → visuals.js → catalog.js → chatbot.js → app.js`.
- **Tek bilgi kaynağı.** Mağaza bilgisi `config.js`'te, ürünler `data.js`'te. Sayfa üretme betiği de bu iki dosyayı tarayıcıdaki gibi çalıştırır; sitede görünen ile üretilen sayfalardaki bilgi hep aynıdır.
- **Üretilen sayfalar.** Her ürün sayfası `urun.html` şablonundan üretilir ve ürünü `<body data-urun>` ile tanır. Eski `urun.html?id=` adresleri çalışmaya devam eder. Sayfası henüz üretilmemiş bir ürün istenirse 404 sayfası onu dinamik ürün sayfasına yönlendirir.
- **Site adresi.** `config.js → siteAdresi` boşken tam adres isteyen etiketler (link önizleme görseli, canonical) ve `sitemap.xml` üretilmez. Adres girilip `npm run sayfalar` çalıştırılınca eklenir.
- **İçerik güvenlik politikası (CSP)** `araclar/sayfalari-uret.mjs → POLITIKA` satırındadır ve her sayfanın başına yazılır. Betik, yazı tipi, görsel ve istekler yalnız siteden; çerçeve yalnız Google Haritalar'dan. Bu yüzden sayfalara satır içi `<script>` yazılmaz, betikler `assets/js/` altına konur. Dışarıdan bir araç (ör. ziyaretçi sayacı) eklenecekse adresi bu satıra yazılmalıdır.
- **Mağaza bilgisi arama motorları için** ana sayfada schema.org `HomeGoodsStore` biçiminde durur (adres, telefon, çalışma saatleri).

## Testler

```bash
npm ci                # ilk sefer: test araçlarını kurar (tarayıcı indirmez, kurulu Chrome kullanılır)
npm test              # bütün testler
npm run sayfalar:kontrol   # yalnız üretilen sayfaların güncelliği
```

| Grup | Ne doğrular |
|---|---|
| `kontroller.spec.mjs` (95) | Ölçü yardımcısı, hızlı yardım, WhatsApp mesajları, keşif formu, favoriler, görseller ve renk önizleme, telefon düzeni, vitrin, ürün sayfası yolları |
| `guvenlik.spec.mjs` (19) | 404 yönlendirmesi site içinde kalır, yerel sunucu yalnız site dosyalarını verir ve ağdan açılmaz, CSP her sayfada ve sızan kodu durdurur |
| `erisilebilirlik.spec.mjs` (22) | axe taraması (WCAG 2.1 A/AA ve iyi uygulamalar), 11 sayfa, açık ve koyu tema |
| `kalite.spec.mjs` (35) | Klavyeyle kullanım, koyu temada kontrast ≥ 4,5, düzen kayması (CLS) < 0,1 (yavaş telefonda da), 390 px'te yatay taşma yok |
| `ayarlar.spec.mjs` (3), `favoriler.spec.mjs` (2) | Keşif kapatılınca hiçbir sayfada keşif yazısı kalmaz; seçilen renk sayfadan sayfaya korunur |
| `uretim.spec.mjs` (8) | 111 ürün sayfası, etiketler, duyuru şeridi, site adresli ve adressiz çıktı, mağaza bilgisi, güncellik |

Son sonuç: **184 / 184 geçti.** Testler her push'ta ve PR'da GitHub Actions'ta da çalışır.

## Yayınlama

Henüz yayında değil. Yayın adresi belli olunca:

1. `assets/js/config.js → siteAdresi` alanına adresi yazın (sonda `/` ile).
2. `npm run sayfalar` çalıştırıp sonucu commit'leyin.
3. Klasörü herhangi bir statik barındırma servisine yükleyin (GitHub Pages, Netlify, Vercel). Build adımı yoktur; `node_modules/`, `tests/` ve `araclar/` yayına gerekmez.

## Çalışma düzeni

- `master` her zaman çalışan ve onaylanmış hâli tutar.
- Her ünite kendi dalında geliştirilir (`unite-1`, `unite-2`, …), onaylanınca PR ile birleşir ve sürüm etiketi alır.
- Commit mesajları Türkçe ve `Kapsam: ne yapıldı` biçimindedir.

## Belgeler

- [Ünite 1 planı](belgeler/04_Kodlama/Unite_1_Hata_Duzeltmeleri_Plani.md) · [rapor](belgeler/04_Kodlama/Unite_1_Hata_Duzeltmeleri.md)
- [Ünite 2 planı](belgeler/04_Kodlama/Unite_2_Gorseller_Plani.md) · [rapor](belgeler/04_Kodlama/Unite_2_Gorseller.md)
- [Ünite 3 planı](belgeler/04_Kodlama/Unite_3_WhatsApp_Yolu_Plani.md) · [rapor](belgeler/04_Kodlama/Unite_3_WhatsApp_Yolu.md)
- [Ünite 4 planı](belgeler/04_Kodlama/Unite_4_Gorunurluk_ve_Kalite_Plani.md) · [rapor](belgeler/04_Kodlama/Unite_4_Gorunurluk_ve_Kalite.md)
- [Ünite 5 planı](belgeler/04_Kodlama/Unite_5_Guvenlik_ve_Hatalar_Plani.md) · [rapor](belgeler/04_Kodlama/Unite_5_Guvenlik_ve_Hatalar.md)
- Fotoğraf kaynakları: [`assets/img/urunler/KAYNAKLAR.md`](assets/img/urunler/KAYNAKLAR.md)

---

© 2026 Hamza Altındağ
