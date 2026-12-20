# Ünite 1 — Hata Düzeltmeleri (Rapor)

**Tarih:** 20.12.2026 · **Dal:** `unite-1` · **Plan:** [Unite_1_Hata_Duzeltmeleri_Plani.md](Unite_1_Hata_Duzeltmeleri_Plani.md)

## Ne yapıldı

| # | Hata | Düzeltme | Dosya |
|---|---|---|---|
| 1 | Ürün sayfası telefonda ekrandan taşıyor | Grid öğelerine `min-width: 0`, ölçü kutularına `width: 100%` | `style.css` |
| 2 | "İlgileniyorum" ürünü listeye eklemiyor | Butondaki ikinci dinleyici (`data-fav`) kaldırıldı | `catalog.js` |
| 3 | Halı ölçüsü yanlış | Kısa kenar ene, uzun kenar boya; her kenarda en az 20 cm; sığan yoksa özel ölçü önerisi | `catalog.js` |
| 4 | 12 kişiden fazlası için 12'li set | `ceil(kişi / 6)` adet 6'lı takım | `catalog.js` |
| 5 | Havlu, bornoz, koltuk örtüsü, yolluğa yatak ölçüsü | Türe göre ölçü seçenekleri (`OLCU_SECENEK`) | `data.js`, `catalog.js` |
| 6 | Çaydanlık, bıçak, tencerede "Kaç kişilik?" | Bu türlerde araç gizli; yalnız bardak ve fincan takımında | `data.js`, `catalog.js` |
| 7 | Sohbet rehberi kelime parçası eşleştiriyor | Kelime başı eşleştirme; önce fiyat ve iletişim niyeti | `chatbot.js` |
| 8 | Zebra, stor, cam balkon, rustikte görünüm seçimi boşuna | Seçim yalnız tül, güneşlik, fon ve halıda; `<button>` + `aria-pressed` | `catalog.js` |
| 10 | Favorilere renk kaydedilmiyor | Kayıt `{ id, renk }`; eski kayıtlar okunurken dönüştürülür; mesajda renk | `app.js`, `catalog.js` |
| 11 | "Tümüne göz at" yalnız perdeye gidiyor | "Tüm kategoriler" → `#kategoriler` | `catalog.js` |
| 12 | "5.0 m" | `toLocaleString("tr-TR")` → "5,0 m" | `catalog.js` |
| — | "fon perdedır" | Ünlü uyumuna göre ek (`dirEki`) | `data.js` |
| — | İletişimde geliştirici talimatı | Harita linki yoksa kutu gizli | `iletisim.html` |
| — | Buton kontrastı | WhatsApp `#157a3c` (5,41:1), altın buton `#8a6420` (5,35:1); koyu temada koyu yazı | `style.css` |
| — | Footer yan boşluğu | `padding-block` ile `.kap` boşluğu korunuyor | `style.css` |

## Testler

Görünmez (headless) Chrome ile yerel sunucuda çalıştırıldı. Hepsi geçti.

| Test | Sonuç |
|---|---|
| 390 px: ürün, ürünler, katalog sayfaları | `scrollWidth` = 390 |
| "İlgileniyorum" | Liste 1 → 2, sayaç 2, renk "Lacivert" kaydedildi; renk değişince "Antrasit" |
| Eski biçimli favori kaydı | Okundu ve dönüştürüldü |
| Favori mesajı | "Kadife Fon – Fon Perde – Antrasit" |
| Halı 100×100 / 400×300 / 300×400 / 200×290 | Özel ölçü / 240×340 / 240×340 / 160×230 |
| Bardak 20 kişi / 4 kişi | 4 adet 6'lı takım (24 kişilik) / 1 adet |
| Çaydanlık | Ölçü aracı gizli |
| Havlu, yorgan, koltuk örtüsü | Türüne uygun ölçü seçenekleri |
| Sohbet: 7 örnek soru | 7/7 doğru konu |
| Perde açıklamaları | "perdedır" sayısı 0 |
| Buton kontrastı | 5,35 ve 5,41 |

## Bilinen sorunlar / sonraki ünitelere kalanlar

- Hata 9 (gerçek fotoğrafın renge göre değişmesi) Ünite 2'de.
- Mağaza bilgileri (telefon, WhatsApp, adres) hâlâ örnek değer.
- İletişim sayfasındaki "Rehber chatbot'a sorun" metni ve sohbet balonu Ünite 3'te değişecek.
