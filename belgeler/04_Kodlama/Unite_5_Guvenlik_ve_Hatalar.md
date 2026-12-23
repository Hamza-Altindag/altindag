# Ünite 5 — Güvenlik ve Hatalar (Rapor)

**Tarih:** 23.12.2026 · **Dal:** `unite-5` · **Plan:** [Unite_5_Guvenlik_ve_Hatalar_Plani.md](Unite_5_Guvenlik_ve_Hatalar_Plani.md)

Kararlar: K1–K5'in hepsinde önerilen seçenek (A) uygulandı.

## Ne yapıldı

| Parça | Önce | Sonra | Dosyalar |
|---|---|---|---|
| 1. Test temeli | 9 kontrol hiçbir şeyi karşılaştırmıyordu, araç yanlış çalışsa da geçiyordu. Keşif testi 24.12.2026'dan sonra kendiliğinden kırılacaktı | Her kontrol açıkça `ok: true` döndürmek zorunda, yoksa kalır. Tarih teste göre hesaplanıyor | `tests/` |
| 2. 404 sayfası | `//baska-site.com/urun/x.html` adresi ziyaretçiyi başka siteye götürüyordu. İç içe adreslerde stil ve menü yoktu | Hedef yalnız sitenin kökünden çözülüyor. Kök `<base>` ile yazılıyor ve `siteAdresi`'ne uyuyor (alt klasörde yayında da çalışır) | `404.html`, `bulunamadi.js`, betik |
| 3. Yerel sunucu | Aynı ağdaki herkes `.git` ve `belgeler/` dahil bütün klasörü okuyabiliyordu | Yalnız bu bilgisayardan açılır, yalnız site dosyalarını verir. Telefonla deneme: `npm run sunucu -- --ag` (dosya kısıtı orada da geçerli) | `araclar/sunucu.mjs`, `README.md` |
| 4. İlgilendiklerim | Kaydedilen renk, ürün yeniden açılınca ilk renge dönüyordu. Listede renk görünmüyordu. Sayaç katalogdan çıkmış ürünleri de sayıyordu | Sayfa kayıtlı renkle açılır, renk yalnız müşteri seçince değişir. Listede kart o renkle ve "Seçtiğiniz renk" satırıyla görünür | `app.js`, `catalog.js`, `style.css` |
| 5. Ölçü yardımcısı | Zebra, stor ve cam balkona pile ve kumaş metresi soruluyordu. Hazır halıda satılmayan boylar öneriliyordu. Tek kişilik ürünlere "çift kişilik" deniyordu. Mesajda renk yoktu | Pilesiz perdede m², rustikte yalnız pencere eni (K1). Hazır halıda yalnız 160×230 ve 200×290 (K2). 5 modelde kişilik sabit, yastık kılıfında yalnız adet. Seçilen renk bütün mesajlarda. 20–2000 cm dışındaki ölçüde hesap yapılmaz | `catalog.js`, `data.js` |
| 6. Keşif ayarı | `kesif.aktif: false` yapılınca duyuruda, ürün metinlerinde, Hakkımızda'da ve hızlı yardımda "ücretsiz keşif" kalıyordu. Form, ilçeye yalnız boşluk yazılmasını kabul ediyordu | Hepsi tek ayara bağlı, üretilen 111 sayfa dahil (K3). Boşluk kabul edilmiyor | `config.js`, `data.js`, `kesif.js`, sayfalar, betik |
| 7. Hızlı yardım | "ücretsiz keşif istiyorum" fiyat cevabına gidiyordu. Kargo, montaj, taksit, iade ve "FIYAT" anlaşılmıyordu | Hepsi doğru konuya gider. Mağaza kuralını bilmediğimiz konularda cevap uydurulmaz; konusu yazılı WhatsApp mesajı açılır (K4) | `chatbot.js` |
| 8. Mobil menü | Esc kapatmıyordu; bağlantıya basınca ekran okuyucu menüyü hâlâ açık sanıyordu | Esc kapatır ve odağı düğmeye döndürür. Menü ve "Ürünler" alt menüsü durumunu bildirir | `app.js` |
| 9. CSP | Sayfaya sızan yabancı bir betiği durduracak bir şey yoktu | İçerik güvenlik politikası 119 sayfanın hepsinde: betik, yazı tipi, görsel ve bağlantılar yalnız siteden, çerçeve yalnız Google Haritalar'dan. Sayfa içi betikler ayrı dosyalara taşındı | `anasayfa.js`, `iletisim.js`, `hakkimizda.js`, `bulunamadi.js`, betik, sayfalar |

## Ünite sırasında bulunan kayma

Sayfa içi betikler ayrı dosyaya taşınınca, telefonda ana sayfa açılırken içerik kaymaya başladı (CLS 0,36; sınır 0,1). Tam test takımı bunu yakaladı. İki sebep vardı; ikisi de eskiden beri vardı ama nadiren görünüyordu:

| Sebep | Düzeltme |
|---|---|
| Telefonda üst fotoğrafın yeri önceden ayrılmıyordu; fotoğraf gelince altındaki bölüm 224 px iniyordu | Yer CSS'te ayrıldı (`aspect-ratio`) |
| 390 px genişlikte iki düğmeye 357,9 px gerekiyor, yer 358 px. Yazı tipi yüklenirken düğmeler bir an alt alta düşüyordu (66 px) | Düğme arası biraz daraltıldı; 3 px pay kaldı |

Ana sayfa, 390 px, 9. parçadan önceki sürümle yan yana ölçüm (sınırı aşan / deneme):

| Koşul | 9. parçadan önce | Düzeltmeden sonra |
|---|---|---|
| İşlemci 4 kat yavaş | 1 / 6 (en çok 0,296) | 0 / 6 (en çok 0) |
| Ağ gecikmesi 20 ms | 2 / 6 (en çok 0,145) | 0 / 6 (en çok 0) |
| 60 ms ve 4 kat yavaş işlemci | 0 / 6 (en çok 0,074) | 0 / 6 (en çok 0) |
| 150 ms ve 4 kat yavaş işlemci | 0 / 6 (en çok 0,074) | 0 / 6 (en çok 0) |

Bu yüzden teste "yavaş telefon" koşulu eklendi (5 sayfa).

## Kapanış öncesi gözden geçirme

Birleştirmeden önce değişiklikler baştan okundu ve müşterinin yazabileceği 127 soruyla, katalogdaki bütün tür adlarıyla denendi. Dört eksik çıktı, dördü de düzeltildi:

| Bulgu | Düzeltme |
|---|---|
| Bazı sorular yanlış konuya gidiyordu: "kargo eve geliyor mu" keşfe, "bu ölçü kaça gelir" keşfe, "perdelerimi değiştirmek istiyorum" iadeye. "Çay bardağı" ve "ne kadar" anlaşılmıyordu; "yolluk" soran, yolluk bulunmayan Halı bölümüne gidiyordu | Eşleştirme kuralları düzeltildi. 86 soru ve 26 tür adı kalıcı test oldu |
| İletişim sayfasında "Ücretsiz keşif iste"ye basınca pencere açık kalıyor, telefonda formun tamamını kapatıyordu | Site içi bağlantıda pencere kapanıyor |
| Mobilde "Ürünler" başlığı, ilk dokunuşa kadar ekran okuyucuya açılır menü olduğunu bildirmiyordu | Durum baştan bildiriliyor; masaüstünde normal bağlantı |
| `config.js → chatbotAI` alanına ileride bir adres yazılırsa yeni güvenlik politikası o adresi engelleyecekti | Sayfa üretme betiği politikaya yalnız o adresi ekliyor |

## Testler

**191 / 191 geçti** (önceki ünite: 126).

| Grup | Adet | Ne doğrular |
|---|---|---|
| Davranış kontrolleri | 101 | Ölçü yardımcısı (her araç türü, aralık dışı değerler, mesajda renk), hızlı yardım (soru listesi ve tür adları), mesajlar, keşif formu, favoriler, görseller, telefon düzeni |
| Güvenlik | 20 | 404 yönlendirmesi başka siteye çıkmaz, iç içe adreste stil ve menü çalışır; sunucu site dışı dosyayı ve ağ bağlantısını reddeder; CSP her sayfada, site kendi politikasına takılmaz, sızan betik, çerçeve ve istek engellenir, harita açılır |
| axe taraması | 22 | 11 sayfa, açık ve koyu tema |
| Kalite | 35 | Klavye, koyu tema kontrastı, düzen kayması (masaüstü, telefon, yavaş telefon), 390 px'te taşma yok |
| Ayarlar | 3 | Keşif kapalıyken 10 adreste ve üretilen 111 sayfada keşif yazısı yok; boşluk yazılmış ilçe gönderilmez |
| Favoriler | 2 | Renk sayfadan sayfaya korunur |
| Sayfa üretme | 8 | Üretilen sayfalar, etiketler, güncellik |

## Plandan farklar

- **Favoriler ve keşif testlerinden üçü** çerçeve (`iframe`) yerine gerçek sayfa geçişiyle yazıldı. CSP site içi çerçeveye de izin vermiyor; test için politika gevşetilmedi.
- **"Evde ölçü" sorusu:** Keşif kapalıyken "evime ölçüye gelir misiniz" sorusu da "mağazamız cevaplasın" yoluna gider.
- **Ana sayfadaki kayma düzeltmesi** planda yoktu; 9. parçanın yan etkisi olduğu için bu ünitede çözüldü.
- **Saten Çarşaf** modelinde nevresim ölçüsü (cm) artık yazmıyor; çarşafın ölçüsü katalogda yok.

## Bilinen sorunlar / sonraki işler

- **CSP `<meta>` ile veriliyor.** Başka bir sitenin bu siteyi çerçeve içinde göstermesini engelleyen kural (`frame-ancestors`) yalnız sunucu başlığıyla verilebilir. Sitede giriş ya da ödeme olmadığı için etkisi düşük; başlık eklemeye izin veren bir barındırmaya geçilirse eklenir.
- **İletişim sayfası** yavaş telefonda 0,08 kayıyor (sınır 0,1): telefon ve adres JavaScript ile yazılıyor. Kalıcı çözüm bu bilgilerin de HTML'e hazır yazılması.
- **Mağazadan doğrulanacaklar:** ücretsiz keşif, montaj, kargo, taksit ve iade kuralları; gerçek telefon, adres ve WhatsApp numarası.
