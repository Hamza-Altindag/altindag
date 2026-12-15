# Altındağ — Dijital Mağaza Sitesi

Altındağ mağazasının dijital vitrini: perde, halı, züccaciye ve ev tekstili
ürünlerini telefondan/bilgisayardan gezmek, renkleri denemek, beğenilenleri
listeleyip **WhatsApp'tan fiyat bilgisi almak** için.

Klasik e-ticaret **değildir** — sepet/ödeme yoktur. Amaç: mağazayı tanıtmak ve
dijitalleştirmek.

![Ana sayfa](docs/ekran-goruntuleri/ana-sayfa.png)

| Ürün detayı (renk deneme, oda görünümü) | Katalog | Mobil |
| --- | --- | --- |
| ![Ürün detayı](docs/ekran-goruntuleri/urun-detay.png) | ![Katalog](docs/ekran-goruntuleri/katalog.png) | ![Mobil](docs/ekran-goruntuleri/mobil.jpg) |

## Özellikler

- **4 kategori, 26 ürün türü, 111 model** — her model 5 renkte, kodla üretilen SVG görsellerle
- **Renk deneme ve oda görünümü** — seçilen renk ürüne ve örnek oda sahnesine anında uygulanır
- **İlgilendiklerim** — beğenilen ürünler tarayıcıda saklanır, tek mesajla WhatsApp'tan sorulur
- **Ölçü yardımcısı** — perde, halı, takım ve tekstil için ölçü/adet önerisi
- **Sohbet rehberi** — kural tabanlı, ileride yapay zekâ servisine bağlanabilecek şekilde ayrık
- **Build adımı yok** — saf HTML, CSS ve JavaScript; her statik hosting'de çalışır

## Nasıl çalıştırılır (yerelde önizleme)

Site tamamen statik. Bir yerel sunucu yeterli:

```bash
cd ~/altindag
python3 -m http.server 8080
```

Sonra tarayıcıdan: <http://localhost:8080>

> Dosyaya çift tıklayıp `file://` ile açmak da çoğunlukla çalışır ama sunucuyla
> açmak daha sağlıklıdır.

## Yayınlama

`altindag/` klasörünün tamamını şu servislerden birine sürükleyip bırakın:

- **Netlify** — <https://app.netlify.com/drop>
- **GitHub Pages** — repoya push edip Pages'i açın
- **Vercel** — `vercel` CLI ya da panelden içe aktarma

Build adımı yoktur.

## Mağaza bilgilerini güncelleme

Tek dosya: **`assets/js/config.js`**
WhatsApp numarası, telefon, adres, çalışma saatleri, Instagram, duyuru şeridi
metni ve harita (Google Haritalar "Haritayı yerleştir" embed linki) buradan
girilir.

## Ürün / renk ekleme

**`assets/js/data.js`** içindeki `KATALOG` nesnesi. Her model:

```js
mk("Model Adı", "tarz açıklaması", "malzeme", "renk1", "renk2", "renk3", "renk4", "renk5")
```

Renk anahtarları dosyanın başındaki `P` paletinde tanımlıdır (yenisini oraya ekleyin).

## Gerçek fotoğraf ekleme

Bir modele `foto: ["assets/img/xxx.jpg", ...]` alanı ekleyin; site o modelde
otomatik olarak SVG yerine fotoğrafı gösterir.

## Dosya yapısı

```
altindag/
├── index.html, urunler.html, katalog.html, urun.html,
│   favoriler.html, hakkimizda.html, iletisim.html, 404.html
├── assets/
│   ├── css/style.css
│   └── js/
│       ├── config.js    → mağaza bilgileri (tek düzenleme noktası)
│       ├── data.js      → ürün kataloğu
│       ├── visuals.js   → SVG ürün görselleri ve oda sahnesi
│       ├── catalog.js   → katalog, ürün sayfası, ölçü yardımcısı
│       ├── chatbot.js   → sohbet rehberi
│       └── app.js       → menü, altbilgi, favoriler
└── docs/ekran-goruntuleri/
```

Ayrıntılı geliştirme geçmişi ve kararlar: **`GELISTIRME-GUNLUGU.md`**
