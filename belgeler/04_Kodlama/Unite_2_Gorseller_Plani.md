# Ünite 2 — Gerçek Fotoğraflar ve Renk Önizleme (Plan)

**Tarih:** 20.12.2026 · **Dal:** `unite-2` · **Kaynak:** site incelemesi (ürün görselleri, hata 9)

## Kapsam

| Konu | Değer | Karar |
|---|---|---|
| Fotoğraf kaynağı | Unsplash, ücretsiz Unsplash Lisansı | 32 fotoğraf: 20 ürün/oda, 12 kumaş dokusu |
| Boyutlar | 1600 px (ürün sayfası) + 640 px (kartlar) | Kartlar büyük dosya indirmesin |
| Kart ve oda görünümü | Ürün fotoğrafı, boyanmaz | Köşede "Temsili görsel" notu |
| Renk önizleme | Doku fotoğrafı gri tona çevrilip seçilen renkle `multiply` karışımında boyanır | Kumaş, halı ve tekstilde |
| Züccaciye | Fotoğraf boyanmaz | Renk küçük görsellerde renk dairesiyle gösterilir |
| Mağaza fotoğrafı | Modelde `foto: [...]` varsa o kullanılır, renk sırasına göre | Hata 9 |
| Eski SVG çizimler | Kaldırılır | — |

## Bu ünitede yok

Mağazanın kendi fotoğrafları (geldikçe `foto` alanına eklenecek), mobil WhatsApp çubuğu, SEO.

## Parçalar ve sıra

| # | Parça | Dosyalar | Bağlı olduğu |
|---|---|---|---|
| 1 | Fotoğrafların indirilmesi ve kaynak listesi | `assets/img/urunler/` | O1 onayı |
| 2 | Görsel katmanı: fotoğraf + renk boyama, SVG'nin kaldırılması | `visuals.js`, `style.css` | 1 |
| 3 | Ürün sayfası: renk önizleme / örnek fotoğraf seçimi, küçük görseller, `foto` desteği | `catalog.js`, `data.js` | 2 |
| 4 | README ve belgeler | `README.md` | 3 |

## Testler

| Test | Ne doğrular |
|---|---|
| 32 dosya | Hepsi JPEG, boş değil |
| Ürün sayfasında renk değişimi | Doku katmanının rengi seçilen renge geçiyor |
| Kartlar | 640 px dosya yükleniyor, "Temsili görsel" notu var |
| Modelde `foto` alanı | Fotoğraf renk sırasıyla değişiyor |
| Konsol | Hata yok |
