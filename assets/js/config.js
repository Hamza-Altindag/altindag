/* ============================================================================
   ALTINDAĞ — MAĞAZA AYARLARI
   ----------------------------------------------------------------------------
   Bu dosya sitenin TEK düzenleme noktasıdır. Mağaza sahibi buradaki bilgileri
   kendi bilgileriyle değiştirir; sitenin geri kalanına dokunmaya gerek yoktur.
   ========================================================================== */

window.ALTINDAG_CONFIG = {

  /* --- Mağaza kimliği ------------------------------------------------------ */
  marka: "Altındağ",
  slogan: "Evinizin dokusu, perdeden halıya, sofradan yatak odasına.",
  kurulusYili: 1998,

  /* --- Yayın adresi ve konum (sayfa üretme betiği de kullanır) -------------- */
  // Site yayına alınınca tam adresi yazın, sonda "/" olsun. Örn: "https://alanadi.com.tr/"
  // Doluysa link önizleme görseli, canonical etiketi ve sitemap.xml üretilir. Değişince: npm run sayfalar
  siteAdresi: "",
  // Sayfa başlıklarına eklenir: "… — Altındağ | Merkez, Kayseri". Boşsa eklenmez.
  konum: { ilce: "", sehir: "" },

  /* --- İletişim (PLACEHOLDER — gerçek bilgilerle değiştirin) -------------- */
  iletisim: {
    // WhatsApp numarası: ülke kodu + numara, SADECE rakam. Örn: 905XXXXXXXXX
    whatsapp: "905000000000",
    // Görünen telefon (tıklayınca arama başlar)
    telefon: "+90 500 000 00 00",
    telefonLink: "+905000000000",
    // Boş bırakılırsa sitede e-posta satırı gösterilmez.
    eposta: "",
    adres: "Örnek Mah. Çarşı Cad. No: 00, Merkez / İl",
    // Google Haritalar'da "paylaş > yer yerleştir" ile alınan embed linki:
    haritaEmbed: "",
    calismaSaatleri: [
      { gun: "Pazartesi – Cumartesi", saat: "09:00 – 19:00" },
      { gun: "Pazar", saat: "10:00 – 17:00" }
    ]
  },

  /* --- Sosyal medya (boş bırakılanlar gizlenir) -------------------------- */
  sosyal: {
    instagram: "",   // örn. "https://instagram.com/magazaadi"
    facebook: "",
    youtube: "",
    tiktok: ""
  },

  /* --- Ana sayfa kampanya / duyuru şeridi -------------------------------- */
  duyuruSeridi: {
    aktif: true,
    metin: "Yeni sezon perde ve kışlık halı koleksiyonu mağazamızda",
    // yalnız kesif.aktif: true iken metnin sonuna " • " ile eklenir
    kesifMetni: "Ücretsiz keşif ve ölçü"
  },

  /* --- Vitrin: ana sayfada ve Ürünler sayfasında "Öne çıkan" diye gösterilen ürünler --- */
  // Ürün kimlikleri ürün sayfasının adresindeki ?id= değeridir. "Öne çıkan" rozeti yalnız bunlarda görünür.
  vitrin: [
    "perde--tul--ada-tul",
    "perde--guneslik--gunduz-keten",
    "hali--kislik--pelus-kislik",
    "hali--yazlik--pamuk-kilim",
    "zuccaciye--caydanlik--celik-caydanlik",
    "zuccaciye--bardak--ince-belli-cay-bardagi",
    "ev-tekstil--havlu--pamuk-banyo-havlusu",
    "ev-tekstil--bornoz-takimi--kimono-bornoz-takimi"
  ],

  /* --- Ücretsiz keşif (evde ölçü) ---------------------------------------- */
  // Mağaza bu hizmeti vermiyorsa aktif: false yapıp "npm run sayfalar" çalıştırın; form, butonlar,
  // duyuru, ürün metinleri ve hızlı yardımdaki bütün keşif yazıları birlikte kalkar.
  // Form bir sunucuya gitmez: bilgileri hazır bir WhatsApp mesajına çevirir.
  kesif: {
    aktif: true,
    urunler: ["Perde", "Halı", "Perde ve halı", "Diğer"],
    saatler: ["Sabah (09:00 – 12:00)", "Öğle (12:00 – 15:00)", "Öğleden sonra (15:00 – 19:00)"],
    mesajBasi: "Merhaba, web sitenizden ücretsiz keşif istiyorum."
  },

  /* --- "Bilgi Al" butonu davranışı -------------------------------------- */
  bilgiAl: {
    // Müşteri WhatsApp'a yönlenince otomatik yazılan mesaj şablonu.
    // {urun} ve {renk} yer tutucuları doldurulur. "web siteniz" ifadesi siteden gelen mesajları ayırır;
    // silinirse site "web sitenizden yazıyorum" ifadesini kendisi ekler.
    mesajSablonu: "Merhaba, web sitenizdeki \"{urun}\" ürünü ({renk}) hakkında fiyat bilgisi almak istiyorum.",
    favoriMesajBasi: "Merhaba, web sitenizde beğendiğim şu ürünler hakkında bilgi almak istiyorum:"
  },

  /* --- İleride yapay zekâ chatbot için (şimdilik pasif) ----------------- */
  chatbotAI: {
    aktif: false,
    endpoint: ""   // ileride kendi backend adresiniz; yazınca "npm run sayfalar" çalıştırın (güvenlik politikası o adrese izin verir)
  }
};
