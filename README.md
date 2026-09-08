# Altındağ — Dijital Mağaza Sitesi

Altındağ mağazasının dijital vitrini: perde, halı, züccaciye ve ev tekstili
ürünlerini telefondan/bilgisayardan gezmek, renkleri denemek, beğenilenleri
listeleyip **WhatsApp'tan fiyat bilgisi almak** için.

Klasik e-ticaret **değildir** — sepet/ödeme yoktur. Amaç: mağazayı tanıtmak ve
dijitalleştirmek.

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

Ayrıntılı geliştirme geçmişi ve kararlar: **`GELISTIRME-GUNLUGU.md`**
