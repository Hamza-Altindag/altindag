# Ünite 5 — Güvenlik ve Hatalar (Plan)

**Tarih:** 23.12.2026 · **Dal:** `unite-5` · **Kaynak:** 23.12.2026 tarihli proje incelemesi, madde 1–3 ve 5–14

Bu ünite iki işi bir araya getiriyor: yayına çıkmadan önce kapatılması gereken güvenlik eksikleri ve müşteriye ya da mağazaya yanlış bilgi giden hatalar. Hiçbiri gerçek mağaza bilgisini beklemiyor.

İnceleme sırasında testlerde de iki sorun bulundu, bu yüzden işe testlerden başlanıyor:

- Davranış kontrollerinin 9'u hiçbir sonucu karşılaştırmıyor (7'si ölçü yardımcısında). Araç yanlış cevap verse de geçiyorlar; aşağıdaki ölçü hataları bu yüzden fark edilmedi.
- Keşif formu testinde sabit bir tarih var (24.12.2026). Form en erken yarını kabul ettiği için test 24.12.2026'dan itibaren kendiliğinden kırılıyor.

## Önce karar verilecekler

Boş bıraktığın maddede önerileni uygularım. Kısa cevap yeterli, örneğin `K2: B, geri kalanlar önerilen`.

| # | Konu | Seçenekler | Önerilen |
|---|---|---|---|
| K1 | **Pileli olmayan perdelerde ölçü yardımcısı** (zebra, stor, cam balkon, rustik: 17 ürün). Bugün hepsinde pile hesabı yapıyor. | **A)** Zebra, stor ve cam balkonda pile seçimi kalkar, en × boydan yaklaşık alan (m²) gösterilir. Rustikte yalnız pencere eni sorulur, hesap yapılmaz; ölçü mesaja yazılır. **B)** Bu 17 üründe araç tamamen gizlenir. | **A**: müşteri ölçüsünü yine tek dokunuşla gönderir |
| K2 | **Hazır 6 m² halı.** Bugün satılmayan boyları da öneriyor. | **A)** Yalnız 160×230 ve 200×290 önerilir. Alan ikisine de küçükse "hazır boylar bu alana büyük gelir" denir ve diğer halılara bağlantı verilir. **B)** Araç gizlenir. | **A** |
| K3 | **Keşif kapatılınca kalan yazılar.** `kesif.aktif: false` yapılınca duyuru, Hakkımızda, ürün metinleri ve hızlı yardımda "ücretsiz keşif" kalıyor. | **A)** Hepsi tek ayara bağlanır. Duyuruda keşif bölümü `config.js`'te ayrı bir satır olur. **B)** Yazılar elle değiştirilir. | **A** |
| K4 | **Hızlı yardımın bilmediği sorular** (kargo, montaj, taksit, iade). Mağazanın bu konulardaki kuralları bilinmiyor. | **A)** Soru tanınır, cevap uydurulmaz: "Bunu mağazamız netleştirsin" denir ve konuya özel hazır WhatsApp mesajı açılır. **B)** Mağazadan bilgi gelene kadar bugünkü "anlayamadım" cevabı kalır. | **A** |
| K5 | **Yerel sunucu.** Bugün aynı ağdaki cihazlar siteyi ve gizli dosyaları (`.git`, onay dosyası) açabiliyor. | **A)** Yalnız bu bilgisayardan açılır. Telefondan denemek için `npm run sunucu -- --ag` yazılır. Nokta ile başlayan dosyalar ve onay dosyası iki durumda da verilmez. **B)** Yalnız gizli dosyalar engellenir, ağ açık kalır. | **A** |

GitHub depo ayarları (dal koruması ve Dependabot) kod işi olmadığı için ayrı bir onaydır: O10.

## Kapsam

| # | Konu | Bugün | Bu üniteden sonra |
|---|---|---|---|
| 1 | Açık yönlendirme (404 sayfası) | `//baska-site.com/urun/x.html` biçimindeki adres ziyaretçiyi başka siteye götürüyor | Yönlendirme yalnız sitenin kendi içinde kalır |
| 2 | Yerel sunucu | Ağdan erişilebiliyor, gizli dosyaları veriyor | K5 |
| 3 | İçerik güvenlik politikası (CSP) | Yok | Her sayfada var. Sayfa içi betikler ayrı dosyaya taşınır; yalnız sitenin kendi betikleri çalışır |
| 6 | Favori rengi | Ürün sayfası yeniden açılınca kayıtlı renk ilk renge dönüyor | Renk yalnız kullanıcı seçince değişir. Sayfa kayıtlı renkle açılır, listede seçilen renk görünür |
| 7 | Ölçü: pileli olmayan perdeler | 17 üründe yanlış kumaş miktarı | K1 |
| 8 | Ölçü: hazır halı | Olmayan boy öneriyor | K2 |
| 9 | Ölçü: yatak | Tek kişilik ürüne "çift kişilik", yastık kılıfına yatak ölçüsü öneriyor | Tek ya da çift kişilik olan modelde seçim sabitlenir; yastık kılıfında yalnız adet sorulur |
| 10 | Ölçü mesajı | Seçilen renk yok | Bütün ölçü mesajlarında renk yazar, renk değişince mesaj da değişir |
| 11 | Keşif ayarı | Kapatınca yazılar kalıyor | K3 |
| 12 | Hızlı yardım | "Ücretsiz keşif" fiyat sorusu sanılıyor; büyük harfle "FIYAT" anlaşılmıyor | Keşif sorusu keşif formuna gider; K4 |
| 13 | 404 sayfası | İç içe adreslerde stil, menü ve bağlantılar bozuk | Her derinlikte aynı görünür |
| 14 | Küçük hatalar | Yalnız boşluk yazılmış ilçe kabul ediliyor; silinmiş ürün favori sayacında kalıyor; mobil menü Esc ile kapanmıyor ve kapandığını ekran okuyucuya bildirmiyor | Üçü de düzelir |
| — | Testler | 9 kontrol sonuç karşılaştırmıyor, 1 test tarihe bağlı | Hepsi gerçek sonucu denetler, tarih teste göre hesaplanır |

## Bu ünitede yok

- KVKK metni, ürün iddiaları (indüksiyon, antibakteriyel), otomatik ürün metinleri ve gerçek mağaza bilgileri (madde 4, 15–17). Mağazadan bilgi gerekiyor.
- Tasarım ve fotoğraflar (madde 18–24).
- Google, hız ve kod tekrarı (madde 25–28).
- `X-Frame-Options` gibi sunucu başlıkları. Bunlar sayfaya yazılamaz, barındırma servisinde ayarlanır; yayın adresi belli olunca bakılır.

## Parçalar ve sıra

| # | Parça | Dosyalar | Bağlı olduğu |
|---|---|---|---|
| 1 | Test temeli: sonuç karşılaştırmayan 9 kontrol, tarihe bağlı test. Karşılaştırmayan bir kontrol yazılırsa test bunu hata sayar | `tests/kontroller.spec.mjs`, `tests/kontroller/` | — |
| 2 | 404 sayfası: güvenli yönlendirme, her derinlikte doğru görünüm | `404.html`, `araclar/sayfalari-uret.mjs` | — |
| 3 | Yerel sunucu | `araclar/sunucu.mjs`, `README.md` | K5 |
| 4 | Favoriler: renk kaydı, listede renk, sayaç | `app.js`, `catalog.js` | 1 |
| 5 | Ölçü yardımcısı: perde türleri, hazır halı, yatak, mesajda renk | `catalog.js`, `data.js` | 1, K1, K2 |
| 6 | Keşif tek ayarda, keşif formunda boşluk denetimi | `config.js`, `data.js`, `catalog.js`, `chatbot.js`, `kesif.js`, `hakkimizda.html`, betik | K3 |
| 7 | Hızlı yardım: keşif, kargo, montaj, taksit, iade, büyük harf | `chatbot.js` | 6, K4 |
| 8 | Mobil menü: Esc ve ekran okuyucu durumu | `app.js` | — |
| 9 | CSP: sayfa içi betikler ayrı dosyaya, politika betikle her sayfaya | sayfalar, `assets/js/`, betik, `urun/` | 2, 6 |
| 10 | Rapor, README | belgeler, `README.md` | 1–9 |

## Varsayılan değerler

| Alan | Değer | Neden |
|---|---|---|
| Alan gösterimi | m², bir ondalık (200 × 250 cm → 5,0 m²) | Kumaş metresiyle aynı biçim |
| Ölçü sınırı | 20–2000 cm dışındaki değerde hesap yapılmaz, ölçünün kontrol edilmesi istenir | Bugün 1 cm ya da 999999 cm de hesaplanıyor |
| Halı kenar payı | Her kenarda en az 20 cm | Ünite 1 kararı, değişmiyor |
| 404 sayfasının kökü | `siteAdresi` doluysa onun yolu, boşsa `/` | Yayında `/altindag/` gibi bir alt klasörde de çalışır |
| CSP | Betik, yazı tipi, görsel ve bağlantılar yalnız siteden; çerçeve yalnız Google Haritalar; satır içi stile izin var | Renk noktaları rengini satır içi stilden alıyor |

## Testler

| Test | Ne doğrular |
|---|---|
| Yönlendirme | `//baska-adres/urun/x.html` sitede kalır; sayfası üretilmemiş ürün hâlâ dinamik sayfada açılır |
| 404 | `/a/b/c.html` adresinde stil, menü ve "Ana sayfa" bağlantısı doğru |
| Sunucu | `.git/config` ve onay dosyası 404 döner; ağ adresinden bağlanılamaz |
| CSP | Her sayfada politika var; bütün sayfalarda politika ihlali ve konsol hatası yok; sayfaya eklenen yabancı betik çalışmaz |
| Favori | Lacivert kaydedilip ürün yeniden açılınca Lacivert kalır; silinmiş ürün sayaca girmez |
| Ölçü: perde | Tül, güneşlik ve fonda kumaş metresi; zebra, stor ve cam balkonda m²; rustikte yalnız en |
| Ölçü: hazır halı | 300×400 → 200×290; 210×280 → 160×230; 130×200 → uyarı. Başka boy hiç çıkmaz |
| Ölçü: yatak | Çocuk nevresimi ve TV battaniyesi tek kişilik; yastık kılıfında yatak ölçüsü yok |
| Ölçü mesajı | Bütün araç türlerinde seçilen renk mesajda |
| Keşif kapalı | Hiçbir sayfada ve üretilen sayfalarda "keşif" geçmez |
| Hızlı yardım | "ücretsiz keşif istiyorum", "kargo var mı", "montaj yapıyor musunuz", "FIYAT" doğru cevaba gider; Ünite 1'deki sorular bozulmaz |
| Keşif formu | Yalnız boşluk yazılmış ilçe gönderilmez; test herhangi bir günde geçer |
| Mobil menü | Esc kapatır, durum ekran okuyucuya bildirilir |
| Mevcut testler | Tamamı geçer |

## "Bitti" tanımı

Bütün testler bilgisayarda ve GitHub Actions'ta geçer, ünite elle denenir ve onaylanır. Sonra PR, birleştirme ve `v0.6-unite5` etiketi.
