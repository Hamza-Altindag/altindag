# Altındağ — Dijital Mağaza Sitesi

Altındağ mağazasının dijital vitrini: perde, halı, züccaciye ve ev tekstili
ürünlerini telefondan/bilgisayardan gezmek, renkleri denemek, beğenilenleri
listeleyip **WhatsApp'tan fiyat bilgisi almak** için.

Klasik e-ticaret **değildir** — sepet/ödeme yoktur. Amaç: mağazayı tanıtmak ve
dijitalleştirmek.

![Ana sayfa](docs/ekran-goruntuleri/ana-sayfa.png)

| Ürün detayı (renk önizleme) | Katalog | Mobil |
| --- | --- | --- |
| ![Ürün detayı](docs/ekran-goruntuleri/urun-detay.png) | ![Katalog](docs/ekran-goruntuleri/katalog.png) | ![Mobil](docs/ekran-goruntuleri/mobil.jpg) |

## Özellikler

- **4 kategori, 26 ürün türü, 111 model** — her model 5 renkte
- **Fotoğraf ve renk önizleme** — her türün örnek fotoğrafı; kumaş, halı ve tekstilde seçilen renk kumaş dokusuna anında uygulanır
- **İlgilendiklerim** — beğenilen ürünler ve seçilen renkler tarayıcıda saklanır, tek mesajla (isteğe bağlı ilçeyle) WhatsApp'tan sorulur
- **Telefonda kısa yol** — başlıkta WhatsApp simgesi, ürün sayfasında sabit "WhatsApp'tan fiyat al / Ara" çubuğu
- **Ücretsiz keşif formu** — ilçe, ürün, gün ve saat; sunucu yok, bilgiler hazır bir WhatsApp mesajına dönüşür ve sitede saklanmaz
- **Ölçü yardımcısı** — perde, halı, takım ve tekstil için ölçü/adet önerisi
- **Hızlı yardım** — sağ alttaki yeşil düğme: en üstte WhatsApp, altında sık sorulanlar (kural tabanlı menü)
- **Sayılabilir mesajlar** — her hazır WhatsApp mesajında "web siteniz" ifadesi geçer; mağaza siteden gelen sohbetleri ayırabilir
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
metni, harita (Google Haritalar "Haritayı yerleştir" embed linki), hazır mesaj
şablonları ve ücretsiz keşif ayarları (`kesif.aktif: false` formu ve keşif butonlarını
gizler) buradan girilir.

## Ürün / renk ekleme

**`assets/js/data.js`** içindeki `KATALOG` nesnesi. Her model:

```js
mk("Model Adı", "tarz açıklaması", "malzeme", "renk1", "renk2", "renk3", "renk4", "renk5")
```

Renk anahtarları dosyanın başındaki `P` paletinde tanımlıdır (yenisini oraya ekleyin).

## Fotoğraflar

Şu anki fotoğraflar temsilidir (Unsplash Lisansı; kaynak listesi:
`assets/img/urunler/KAYNAKLAR.md`) ve sitede "Temsili görsel" notuyla gösterilir.
Her fotoğrafın iki boyutu vardır: `ad.jpg` (1600 px, ürün sayfası) ve `ad-k.jpg` (640 px, kartlar).

**Mağazanın kendi fotoğrafını eklemek:** fotoğrafları `assets/img/` altına koyun ve
modele renk sırasıyla `foto: ["assets/img/xxx-bordo.jpg", "assets/img/xxx-lacivert.jpg", ...]`
alanını ekleyin. O model artık temsili fotoğraf yerine bunları gösterir ve renk
seçildikçe fotoğraf değişir.

## Dosya yapısı

```
altindag/
├── index.html, urunler.html, katalog.html, urun.html,
│   favoriler.html, hakkimizda.html, iletisim.html, 404.html
├── assets/
│   ├── css/style.css
│   ├── img/urunler/      → ürün ve kumaş fotoğrafları, KAYNAKLAR.md
│   └── js/
│       ├── config.js    → mağaza bilgileri (tek düzenleme noktası)
│       ├── data.js      → ürün kataloğu
│       ├── visuals.js   → ürün fotoğrafları ve renk önizleme
│       ├── catalog.js   → katalog, ürün sayfası, ölçü yardımcısı
│       ├── chatbot.js   → hızlı yardım penceresi
│       ├── kesif.js     → ücretsiz keşif formu (iletişim sayfası)
│       └── app.js       → menü, altbilgi, favoriler
└── docs/ekran-goruntuleri/
```

Ayrıntılı geliştirme geçmişi ve kararlar: **`GELISTIRME-GUNLUGU.md`**
