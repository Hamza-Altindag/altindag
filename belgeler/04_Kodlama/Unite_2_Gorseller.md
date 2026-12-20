# Ünite 2 — Gerçek Fotoğraflar ve Renk Önizleme (Rapor)

**Tarih:** 20.12.2026 · **Dal:** `unite-2` · **Plan:** [Unite_2_Gorseller_Plani.md](Unite_2_Gorseller_Plani.md)

## Ne yapıldı

| Parça | Sonuç | Dosyalar |
|---|---|---|
| Fotoğraflar | 32 Unsplash fotoğrafı (20 ürün/oda, 12 doku), her biri 1600 px ve 640 px; toplam 9,5 MB. Fotoğrafçı ve bağlantılar `KAYNAKLAR.md`'de | `assets/img/urunler/` |
| Görsel katmanı | Kodla çizilen SVG ürün görselleri kaldırıldı (≈ 390 satır). Her ürün türü bir örnek fotoğrafa ve bir dokuya eşlendi | `visuals.js` |
| Renk önizleme (hata 9) | Doku gri tona çevrilip seçilen rengin üstüne `multiply` ile basılır; renk değişince görsel de değişir | `visuals.js`, `style.css` |
| Ürün sayfası | "Örnek fotoğraf / Renk önizleme" seçimi; renk seçilince önizlemeye geçer. Küçük görseller her rengi gösterir | `catalog.js` |
| Züccaciye | Fotoğraf boyanmaz; "Fotoğraf temsilidir; tüm renkleri mağazamızda görebilirsiniz." notu | `catalog.js` |
| Kartlar | 640 px dosya; türün öne çıkan modeli örnek fotoğrafla, diğer modeller kendi renklerindeki dokuyla gösterilir (aynı fotoğraf tekrarı azaltıldı) | `catalog.js` |
| "Temsili görsel" notu | Kartlarda ve ürün sayfasında görselin köşesinde | `visuals.js`, `style.css` |
| Mağaza fotoğrafı | Modele `foto: [...]` eklenirse temsili fotoğraf yerine o kullanılır, renk sırasıyla değişir, not gösterilmez | `visuals.js`, `data.js` |
| Desenli halılar | Tüylü halı türlerinde "desenli / klasik / göbekli" modeller desenli halı fotoğrafını kullanır | `visuals.js` |
| README | Fotoğraflar bölümü, dosya yapısı, yeni ekran görüntüleri | `README.md`, `docs/ekran-goruntuleri/` |

## Testler

Görünmez (headless) Chrome ile yerel sunucuda çalıştırıldı. Hepsi geçti; Ünite 1 testleri de tekrar çalıştırıldı ve geçti.

| Test | Sonuç |
|---|---|
| 111 ürünün kullandığı tüm görsel dosyaları (kart, büyük, önizleme) | 64 dosya, eksik 0 |
| Katalog kartları | Hepsi 640 px dosya, hepsinde "Temsili görsel" notu |
| Sayfalarda eski SVG | Yok |
| Kadife Fon → Lacivert | Önizleme lacivert (`#26314f`), 1600 px dosya |
| Çaydanlık | Boyama yok, küçük görseller yok, not var |
| Zebra | Tek görünüm, renkle boyanıyor |
| `foto` alanı olan model | Mağaza fotoğrafı renk sırasıyla geliyor |
| 390 px ürün sayfası | Taşma yok |

## Bilinen sorunlar / sınırlar

- Fotoğraflar temsilidir: aynı türdeki modeller aynı örnek fotoğrafı paylaşır. Gerçek çözüm mağazanın kendi fotoğraflarıdır (`foto` alanı hazır).
- Renk önizleme yaklaşıktır: krem ve beyaz gibi çok açık renkler hafif gri, çok koyu renkler dokuyu az gösterir.
- Züccaciyede renk yalnız renk dairesiyle anlatılır.
