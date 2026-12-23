/* ============================================================================
   ALTINDAĞ — ÜRÜN KATALOĞU
   ----------------------------------------------------------------------------
   Katalog burada tanımlanır ve sayfa açılışında window.ALTINDAG.urunler
   dizisine "genişletilir" (her model + açıklama + özellik listesi + renkler).

   Mağazanın kendi fotoğrafını eklemek için modele  foto: ["assets/img/...", ...]
   alanı ekleyin (renk sırasıyla, her renk için bir fotoğraf); visuals.js temsili
   fotoğraf yerine bunları kullanır.
   ========================================================================== */

(function () {

  /* --- Ortak nesne + erken yardımcılar (diğer dosyalar bunlara güvenir) -- */
  window.ALTINDAG = window.ALTINDAG || {};
  // HTML'e yazılan her metin bundan geçer; sitedeki tek tanım budur.
  window.ALTINDAG.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m];
    });
  };

  // Ücretsiz keşif hizmeti açık mı (config.js → kesif.aktif); sitedeki bütün keşif yazıları buna bakar
  window.ALTINDAG.kesifVar = function () {
    const k = (window.ALTINDAG_CONFIG || {}).kesif;
    return !!(k && k.aktif);
  };
  // Duyuru şeridinin metni; şerit kapalıysa ya da metin yoksa boş (app.js ve sayfa üretme betiği kullanır)
  window.ALTINDAG.duyuruMetni = function () {
    const d = (window.ALTINDAG_CONFIG || {}).duyuruSeridi || {};
    return d.aktif ? [d.metin, window.ALTINDAG.kesifVar() && d.kesifMetni].filter(Boolean).join(" • ") : "";
  };

  /* --- Renk paleti (isim + hex). Modeller bu anahtarları kullanır. ------- */
  const P = {
    kar:      { ad: "Kar Beyazı",   hex: "#f5f2ec" },
    ekru:     { ad: "Ekru",         hex: "#ece3d2" },
    krem:     { ad: "Krem",         hex: "#e7dcc4" },
    bej:      { ad: "Bej",          hex: "#d9c5a0" },
    tasBeji:  { ad: "Taş Beji",     hex: "#c8b48d" },
    kum:      { ad: "Kum",          hex: "#cdb98d" },
    biskuvi:  { ad: "Bisküvi",      hex: "#b79a6d" },
    vizon:    { ad: "Vizon",        hex: "#a68f77" },
    kahve:    { ad: "Çikolata",     hex: "#5f4633" },
    tarcin:   { ad: "Tarçın",       hex: "#8a5a3b" },
    acikGri:  { ad: "Açık Gri",     hex: "#cfd0cd" },
    gri:      { ad: "Gri",          hex: "#9b9d9c" },
    fume:     { ad: "Füme",         hex: "#6c7072" },
    antrasit: { ad: "Antrasit",     hex: "#3c4043" },
    siyah:    { ad: "Siyah",        hex: "#222325" },
    pudra:    { ad: "Pudra",        hex: "#e7c9c4" },
    gulKurusu:{ ad: "Gül Kurusu",   hex: "#b97c7c" },
    bordo:    { ad: "Bordo",        hex: "#7a2f38" },
    kiremit:  { ad: "Kiremit",      hex: "#b5573c" },
    tuglaKirmizi:{ ad: "Tuğla Kırmızısı", hex: "#9d4535" },
    hardal:   { ad: "Hardal",       hex: "#c99a3b" },
    altin:    { ad: "Altın Sarısı", hex: "#c8a24a" },
    safran:   { ad: "Safran",       hex: "#d8b15a" },
    yesilCay: { ad: "Çağla Yeşili", hex: "#a9b98b" },
    haki:     { ad: "Haki",         hex: "#6f7355" },
    zeytin:   { ad: "Zeytin Yeşili",hex: "#5c6142" },
    ormanYesili:{ ad: "Orman Yeşili",hex: "#33503f" },
    mint:     { ad: "Nane",         hex: "#bcd9cd" },
    buz:      { ad: "Buz Mavisi",   hex: "#c6d8dd" },
    bebeMavi: { ad: "Bebe Mavisi",  hex: "#a9c4d8" },
    petrol:   { ad: "Petrol Mavisi",hex: "#2f5c66" },
    indigo:   { ad: "İndigo",       hex: "#33456b" },
    lacivert: { ad: "Lacivert",     hex: "#26314f" },
    lila:     { ad: "Lila",         hex: "#c2b3d6" },
    mor:      { ad: "Mürdüm",       hex: "#5c4468" },
    somon:    { ad: "Somon",        hex: "#e6a98c" },
    mercan:   { ad: "Mercan",       hex: "#e07a5f" },
    turkuaz:  { ad: "Turkuaz",      hex: "#4ba5a5" }
  };

  const c = (...keys) => keys.map(k => {
    if (!P[k]) throw new Error("Bilinmeyen renk: " + k);
    return { ad: P[k].ad, hex: P[k].hex };
  });

  /* --- slug yardımcı ---------------------------------------------------- */
  const slug = (s) => s.toString().toLowerCase()
    .replace(/ı/g, "i").replace(/i̇/g, "i")
    .replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u")
    .replace(/ö/g, "o").replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  /* =====================================================================
     KATALOG TANIMI
     Her tür:  { ad, kisa, olcu, gorsel, modeller: [ mk(...) ] }
     mk(ad, uslup, malzeme, ...5 renk anahtarı)
     ===================================================================== */
  const mk = (ad, uslup, malzeme, ...renkler) => ({ ad, uslup, malzeme, renkler: c(...renkler) });
  // Türünün genel ölçü bilgisi uymayan modeller:
  //   kisi: "tek" | "cift" → ölçü yardımcısında yatak seçimi sabitlenir
  //   olcu, olcuSecenek    → türünkinin yerine geçer
  const ek = (model, alanlar) => Object.assign(model, alanlar);

  const KATALOG = {

    perde: {
      ad: "Perde",
      kisa: "Tül, güneşlik, fon, zebra, stor, cam balkon ve rustik — her pencereye bir çözüm.",
      ikon: "perde",
      turler: {
        tul: {
          ad: "Tül Perde", olcu: "perde", gorsel: "tul",
          kisa: "Işığı yumuşatan, mekânı ferah gösteren şeffaf perdeler.",
          modeller: [
            mk("Ada Tül", "sade ve dökümlü", "keten görünümlü tül", "kar", "ekru", "krem", "acikGri", "buz"),
            mk("Dalga Tül", "hafif ondüleli", "mat örme tül", "kar", "ekru", "bej", "pudra", "mint"),
            mk("İnci Tül", "ince sim yollu", "parlak tül", "kar", "krem", "pudra", "bebeMavi", "gri"),
            mk("Sisli Tül", "yoğun dokulu, yarı kapalı", "kalın gofre tül", "ekru", "tasBeji", "acikGri", "fume", "vizon"),
            mk("Papatya Tül", "alt bordürü işlemeli", "kum boncuklu tül", "kar", "krem", "yesilCay", "pudra", "buz")
          ]
        },
        guneslik: {
          ad: "Güneşlik Perde", olcu: "perde", gorsel: "guneslik",
          kisa: "Güneşi süzen, ısı ve parlamayı azaltan gündüz perdeleri.",
          modeller: [
            mk("Gündüz Keten", "düz dokuma, %60 ışık geçirir", "keten karışımı güneşlik", "krem", "bej", "tasBeji", "kum", "acikGri"),
            mk("Bal Güneşlik", "sıcak tonlu, yumuşak süzme", "mikro örgü güneşlik", "krem", "safran", "hardal", "somon", "kum"),
            mk("Gölge Güneşlik", "sık dokulu, güçlü süzme", "kalın polyester güneşlik", "gri", "fume", "vizon", "tasBeji", "haki"),
            mk("Doğa Güneşlik", "bambu görünümlü yatay doku", "doğal elyaf karışımı", "kum", "biskuvi", "vizon", "yesilCay", "krem")
          ]
        },
        fon: {
          ad: "Fon Perde", olcu: "perde", gorsel: "fon",
          kisa: "Tülün önünde duran, hacim ve renk veren dekoratif yan perdeler.",
          modeller: [
            mk("Kadife Fon", "ağır dökümlü, mat kadife", "pamuk kadife", "bordo", "lacivert", "ormanYesili", "antrasit", "hardal"),
            mk("Keten Fon", "doğal dokulu, rahat", "kalın keten", "tasBeji", "vizon", "gri", "haki", "tarcin"),
            mk("Saten Fon", "hafif parlak, akışkan", "gölgeli saten", "krem", "pudra", "indigo", "zeytin", "vizon"),
            mk("Blackout Fon", "ışık geçirmez, ısı yalıtımlı", "üç kat örme blackout", "antrasit", "lacivert", "kahve", "bordo", "fume"),
            mk("Desenli Fon", "büyük yaprak desenli jakar", "jakar dokuma", "krem", "petrol", "hardal", "gulKurusu", "zeytin")
          ]
        },
        zebra: {
          ad: "Zebra Perde", olcu: "perde-duz", gorsel: "zebra",
          kisa: "Şeffaf ve opak şeritli, ışığı kademeli ayarlayan modern stor.",
          modeller: [
            mk("Klasik Zebra", "düz şeritli, her odaya uygun", "polyester zebra kumaş", "kar", "krem", "bej", "gri", "fume"),
            mk("Bambu Zebra", "yatay doğal doku", "keten görünümlü zebra", "krem", "kum", "biskuvi", "vizon", "haki"),
            mk("Gece-Gündüz Zebra", "kalın opak şerit, güçlü karartma", "blackout zebra", "antrasit", "lacivert", "kahve", "fume", "bordo"),
            mk("Simli Zebra", "opak şeritte ince sim", "parlak zebra kumaş", "kar", "pudra", "buz", "gri", "safran"),
            mk("Petek Zebra", "mini geometrik dokulu", "desenli zebra kumaş", "krem", "yesilCay", "petrol", "gulKurusu", "gri")
          ]
        },
        stor: {
          ad: "Stor Perde", olcu: "perde-duz", gorsel: "stor",
          kisa: "Tek parça, düz iner-kalkar; dar ve geniş her pencereye.",
          modeller: [
            mk("Düz Stor", "sade, mat yüzey", "leke tutmaz polyester", "kar", "krem", "bej", "gri", "antrasit"),
            mk("Keten Stor", "doğal dokulu mat", "keten karışımı", "krem", "kum", "vizon", "haki", "tasBeji"),
            mk("Karartma Stor", "ışık geçirmez arka kaplama", "blackout kumaş", "antrasit", "lacivert", "kahve", "bordo", "fume"),
            mk("Baskılı Stor", "tek yüz dijital baskı deseni", "saten polyester", "buz", "yesilCay", "hardal", "gulKurusu", "petrol")
          ]
        },
        cambalkon: {
          ad: "Cam Balkon Perdesi", olcu: "perde-duz", gorsel: "cambalkon",
          kisa: "Katlanır cam balkonlara özel, akordeon ve plise sistemler.",
          modeller: [
            mk("Plise Cam Balkon", "üstten alta plise, raylı", "ısıya dayanıklı plise kumaş", "kar", "krem", "gri", "bej", "fume"),
            mk("Akordeon Güneşlik", "yarı şeffaf katlanır", "mikro delikli güneşlik", "krem", "kum", "acikGri", "vizon", "buz"),
            mk("Karartma Plise", "balkonu tam gölgeleyen", "blackout plise", "antrasit", "lacivert", "kahve", "haki", "bordo"),
            mk("Bal Peteği Plise", "çift kat ısı yalıtımlı", "honeycomb plise", "kar", "krem", "gri", "safran", "yesilCay")
          ]
        },
        rustik: {
          ad: "Rustik Perde", olcu: "rustik", gorsel: "rustik",
          kisa: "Görünür borulu klasik askı sistemi; fon ve tülle birlikte.",
          modeller: [
            mk("Ahşap Rustik Takım", "doğal ahşap boru + halka", "kayın ahşabı", "kahve", "vizon", "tarcin", "antrasit", "kar"),
            mk("Metal Rustik Takım", "mat metal boru, top uçlu", "elektrostatik boyalı metal", "antrasit", "siyah", "altin", "gri", "kahve"),
            mk("İnce Rustik Takım", "narin 16 mm boru", "alüminyum", "kar", "gri", "altin", "siyah", "vizon"),
            mk("Çift Mekanizmalı Rustik", "tül + fon için çift sıra", "çelik + ahşap", "kahve", "antrasit", "vizon", "siyah", "altin")
          ]
        }
      }
    },

    hali: {
      ad: "Halı",
      kisa: "Mevsimine ve odana göre: kışlık, yazlık, mevsimlik, hazır ölçü ve yatak odası halıları.",
      ikon: "hali",
      turler: {
        kislik: {
          ad: "Kışlık Halı", olcu: "hali", gorsel: "hali-yumusak",
          kisa: "Yüksek havlı, sıcacık, adım sesini yutan halılar.",
          modeller: [
            mk("Peluş Kışlık", "uzun hav, ipeksi tuşe", "polyester peluş", "krem", "vizon", "gri", "antrasit", "lacivert"),
            mk("Shaggy Kışlık", "çok uzun dağınık hav", "mikro shaggy iplik", "kar", "bej", "kahve", "fume", "gri"),
            mk("Yün Kışlık", "sık dokuma, doğal yün sıcaklığı", "yün karışımı", "tasBeji", "tarcin", "bordo", "antrasit", "haki"),
            mk("Desenli Kışlık", "klasik göbekli desen, kabartmalı", "ısı-set polyester", "bordo", "lacivert", "vizon", "ormanYesili", "gri"),
            mk("Saçaklı Kışlık", "iki uçta uzun saçak, kadife hav", "akrilik kadife", "krem", "pudra", "fume", "kahve", "petrol")
          ]
        },
        yazlik: {
          ad: "Yazlık Halı", olcu: "hali", gorsel: "hali-duz",
          kisa: "İnce, serin, kolay temizlenen dokuma ve kilim halılar.",
          modeller: [
            mk("Pamuk Kilim", "düz dokuma, çift taraflı", "yıkanabilir pamuk", "kar", "buz", "yesilCay", "gri", "somon"),
            mk("Jüt Görünümlü Yazlık", "hasır dokulu, doğal ton", "polipropilen jüt", "kum", "biskuvi", "vizon", "haki", "krem"),
            mk("Etnik Yazlık", "kilim motifli, ince hav", "ısı-set BCF iplik", "kiremit", "petrol", "hardal", "lacivert", "krem"),
            mk("Vintage Yazlık", "soluk eskitme desen", "pamuk-şönil karışımı", "gri", "gulKurusu", "buz", "vizon", "mint")
          ]
        },
        mevsimlik: {
          ad: "Mevsimlik Halı", olcu: "hali", gorsel: "hali-orta",
          kisa: "Orta hav — dört mevsim serilebilen dengeli halılar.",
          modeller: [
            mk("Modern Mevsimlik", "soft geometrik desen, orta hav", "frize polyester", "gri", "vizon", "lacivert", "hardal", "krem"),
            mk("Klasik Mevsimlik", "geleneksel bordürlü göbekli", "ısı-set polyester", "bordo", "lacivert", "ormanYesili", "vizon", "krem"),
            mk("Düz Mevsimlik", "tek renk, hafif melanj", "BCF frize iplik", "kar", "gri", "fume", "vizon", "petrol"),
            mk("Art Deco Mevsimlik", "büyük çizgisel desen", "polyester-viskon", "antrasit", "safran", "petrol", "gulKurusu", "krem"),
            mk("Bordürlü Mevsimlik", "çerçeveli sade zemin", "frize polyester", "krem", "vizon", "gri", "haki", "lacivert")
          ]
        },
        "hazir-6m2": {
          ad: "Hazır 6 m² Halı", olcu: "hazir", gorsel: "hali-orta",
          kisa: "Standart 160×230 ve 200×290 ölçülerinde, hemen serilir.",
          modeller: [
            mk("6 m² Modern Set", "160×230 ve 200×290, soft desen", "ısı-set polyester", "gri", "vizon", "lacivert", "krem", "hardal"),
            mk("6 m² Klasik Set", "göbekli, salon uyumlu", "frize polyester", "bordo", "lacivert", "ormanYesili", "vizon", "krem"),
            mk("6 m² Düz Set", "tek renk, her dekora", "BCF iplik", "kar", "gri", "fume", "vizon", "antrasit"),
            mk("6 m² Çocuk Set", "neşeli motifli, yıkanabilir", "yumuşak polyester", "buz", "mint", "somon", "safran", "lila")
          ]
        },
        "yatak-odasi": {
          ad: "Yatak Odası Halıları", olcu: "hali", gorsel: "hali-yumusak",
          kisa: "Yatak yanına ve etrafına, ayağa yumuşak gelen takım halılar.",
          modeller: [
            mk("Yatak Yanı Takımı", "3 parça (2 yan + 1 ayakucu)", "peluş polyester", "krem", "pudra", "gri", "vizon", "petrol"),
            mk("Puf Peluş Oda Halısı", "ekstra yumuşak, kaymaz taban", "mikro peluş", "kar", "pudra", "mint", "gri", "lila"),
            mk("Sade Oda Halısı", "tek renk orta hav, dinlendirici", "frize polyester", "vizon", "gri", "buz", "yesilCay", "gulKurusu"),
            mk("Motifli Oda Takımı", "narin desenli 3 parça", "ısı-set polyester", "pudra", "gri", "krem", "petrol", "bordo")
          ]
        }
      }
    },

    zuccaciye: {
      ad: "Züccaciye",
      kisa: "Çaydanlıktan tencere setine — sofranın ve mutfağın her parçası.",
      ikon: "zuccaciye",
      turler: {
        caydanlik: {
          ad: "Çaydanlık Takımı", olcu: null, gorsel: "caydanlik",
          kisa: "Çelik, emaye ve cam gövdeli çift katlı çaydanlıklar.",
          modeller: [
            mk("Çelik Çaydanlık", "18/10 paslanmaz, ısıya dayanıklı sap", "paslanmaz çelik", "gri", "antrasit", "altin", "siyah", "kar"),
            mk("Emaye Çaydanlık", "retro emaye kaplama, nostaljik", "emaye kaplı çelik", "kar", "lacivert", "bordo", "ormanYesili", "kiremit"),
            mk("Cam Demlikli Set", "borosilikat cam demlik + çelik alt", "borosilikat cam", "kar", "gri", "petrol", "antrasit", "altin"),
            mk("Granit Çaydanlık", "granit kaplama, kalın taban", "granit kaplı alüminyum", "antrasit", "siyah", "bordo", "kahve", "gri"),
            mk("Bakır Görünümlü Çaydanlık", "el işi görünümü, dekoratif", "bakır kaplama çelik", "altin", "tarcin", "antrasit", "bordo", "kahve")
          ]
        },
        bardak: {
          ad: "Bardak Takımı", olcu: "adet", gorsel: "bardak",
          kisa: "Çay, su ve kahve için 6'lı ve 12'li cam takımları.",
          modeller: [
            mk("İnce Belli Çay Bardağı", "klasik 6'lı, altın yaldız", "temperli cam", "kar", "altin", "petrol", "bordo", "antrasit"),
            mk("Su Bardağı Seti", "6'lı, kalın tabanlı", "sodalı cam", "kar", "buz", "fume", "yesilCay", "gri"),
            mk("Kahve Yanı Bardağı", "çift cidarlı, sıcağı tutar", "borosilikat cam", "kar", "gri", "antrasit", "altin", "petrol"),
            mk("Meşrubat Takımı", "renkli zemin, 6'lı highball", "renkli cam", "petrol", "yesilCay", "somon", "lila", "buz")
          ]
        },
        "fincan-takimi": {
          ad: "Fincan Takımı", olcu: "adet", gorsel: "fincan",
          kisa: "Türk kahvesi ve çay için tabaklı porselen fincan setleri.",
          modeller: [
            mk("Kahve Fincan Takımı", "6 kişilik, tabaklı, yaldız kenar", "kemik porselen", "kar", "altin", "lacivert", "bordo", "antrasit"),
            mk("Çay Fincan Takımı", "6 kişilik, geniş ağız", "porselen", "kar", "buz", "yesilCay", "pudra", "gri"),
            mk("Desenli Fincan Seti", "el çizimi motifli", "porselen", "kar", "petrol", "hardal", "gulKurusu", "lacivert"),
            mk("Modern Mat Fincan", "mat sırlı, minimal", "stoneware", "antrasit", "vizon", "haki", "krem", "fume")
          ]
        },
        bicak: {
          ad: "Bıçak Seti", olcu: null, gorsel: "bicak",
          kisa: "Blok standlı ve set halinde mutfak bıçakları.",
          modeller: [
            mk("Blok Bıçak Seti", "6 parça + ahşap stand", "paslanmaz çelik + ahşap", "kahve", "antrasit", "siyah", "altin", "gri"),
            mk("Şef Bıçağı Seti", "3 parça (şef, dilimleme, soyma)", "dövme çelik", "antrasit", "siyah", "gri", "altin", "kar"),
            mk("Renkli Saplı Set", "6 parça, mat renkli sap", "seramik kaplı çelik", "petrol", "bordo", "ormanYesili", "hardal", "antrasit"),
            mk("Mıknatıslı Set", "duvara mıknatıslı bar + 5 bıçak", "paslanmaz çelik", "siyah", "kahve", "gri", "antrasit", "altin")
          ]
        },
        "tencere-tava": {
          ad: "Tencere & Tava Seti", olcu: null, gorsel: "tencere",
          kisa: "Granit, döküm ve çelik; indüksiyon uyumlu setler.",
          modeller: [
            mk("Granit Tencere Seti", "7 parça, çizilmez yüzey", "granit kaplı döküm alüminyum", "antrasit", "siyah", "bordo", "kahve", "gri"),
            mk("Çelik Tencere Seti", "9 parça, cam kapak", "18/10 paslanmaz çelik", "gri", "antrasit", "altin", "kar", "siyah"),
            mk("Döküm Tava", "ömürlük, fırın uyumlu", "emaye döküm demir", "bordo", "siyah", "ormanYesili", "antrasit", "kiremit"),
            mk("Granit Tava Seti", "3 parça (20-24-28 cm)", "granit kaplı alüminyum", "antrasit", "kahve", "gri", "siyah", "bordo")
          ]
        }
      }
    },

    "ev-tekstil": {
      ad: "Ev Tekstili",
      kisa: "Havlu, bornoz, örtüler, nevresim, battaniye ve yorgan — evin yumuşak dokusu.",
      ikon: "tekstil",
      turler: {
        havlu: {
          ad: "Havlu", olcu: "secim", gorsel: "havlu",
          kisa: "Yüz, banyo ve el havluları; yumuşak ve emici.",
          modeller: [
            mk("Pamuk Banyo Havlusu", "yoğun ilmek, hızlı kurur", "%100 pamuk 500 gr/m²", "kar", "buz", "gri", "pudra", "petrol"),
            mk("Bambu Havlu", "ipeksi, antibakteriyel", "bambu-pamuk karışımı", "krem", "mint", "gri", "lila", "somon"),
            mk("Otel Tipi Havlu", "kenar bordürlü, ağır gramaj", "ring pamuk", "kar", "ekru", "gri", "buz", "bej"),
            mk("El & Yüz Havlusu Seti", "4'lü, jakar desenli", "pamuk jakar", "krem", "pudra", "yesilCay", "buz", "gri")
          ]
        },
        "bornoz-takimi": {
          ad: "Bornoz Takımı", olcu: "secim", gorsel: "bornoz",
          kisa: "Kadın-erkek bornoz + havlu içeren hediyelik takımlar.",
          modeller: [
            mk("Kimono Bornoz Takımı", "ince dokuma, hafif", "%100 pamuk dokuma", "kar", "gri", "petrol", "pudra", "vizon"),
            mk("Kapüşonlu Bornoz Takımı", "havlu kumaş, sıcak tutar", "pamuk havlu kumaş", "kar", "lacivert", "gri", "bordo", "krem"),
            mk("Nakışlı Çeyiz Takımı", "isim/harf nakışlı, kutulu", "ring pamuk", "kar", "pudra", "buz", "krem", "somon"),
            mk("Aile Bornoz Seti", "anne-baba-çocuk uyumlu", "pamuk havlu kumaş", "buz", "mint", "gri", "somon", "krem")
          ]
        },
        "yatak-ortusu": {
          ad: "Yatak Örtüsü", olcu: "yatak", gorsel: "ortu",
          kisa: "Tek parça yatak örtüleri; çift ve tek kişilik.",
          modeller: [
            mk("Kapitone Yatak Örtüsü", "ince elyaf dolgulu, yıkanabilir", "mikrofiber kapitone", "gri", "vizon", "petrol", "pudra", "krem"),
            mk("Jakar Yatak Örtüsü", "kabartma desenli, saçaklı", "polyester-pamuk jakar", "bordo", "lacivert", "altin", "vizon", "krem"),
            mk("Pike Yatak Örtüsü", "yazlık, ince, serin", "%100 pamuk pike", "kar", "buz", "yesilCay", "somon", "gri"),
            mk("Kadife Yatak Örtüsü", "lüks dokunuş, ağır döküm", "pamuk kadife", "ormanYesili", "bordo", "lacivert", "antrasit", "hardal")
          ]
        },
        "koltuk-ortusu": {
          ad: "Koltuk Örtüsü", olcu: "secim", gorsel: "ortu",
          kisa: "Tekli, ikili, üçlü ve köşe koltuklara uyumlu şallar.",
          modeller: [
            mk("Kaydırmaz Koltuk Şalı", "arkası tutuşlu, kaymaz", "pamuk-polyester dokuma", "vizon", "gri", "petrol", "bordo", "krem"),
            mk("Örme Koltuk Örtüsü", "el örgüsü görünümlü, saçaklı", "şönil örme", "krem", "vizon", "hardal", "gri", "ormanYesili"),
            mk("Kilim Desenli Şal", "etnik motifli çift taraflı", "gobelin dokuma", "kiremit", "lacivert", "hardal", "antrasit", "krem"),
            mk("Su Geçirmez Pati Örtüsü", "leke ve sıvı tutmaz", "kaplamalı mikrofiber", "gri", "antrasit", "vizon", "petrol", "kahve")
          ]
        },
        "hali-ortusu": {
          ad: "Halı Örtüsü / Yolluk", olcu: "secim", gorsel: "yolluk",
          kisa: "Halıyı koruyan ince yolluk ve halı üstü örtüleri.",
          modeller: [
            mk("Kaymaz Yolluk", "istenen boyda kesilir, lastikli taban", "kabartma polyester", "gri", "vizon", "lacivert", "bordo", "krem"),
            mk("Dekoratif Halı Örtüsü", "kilim desenli koruyucu örtü", "gobelin dokuma", "kiremit", "petrol", "hardal", "antrasit", "krem"),
            mk("Mutfak Yolluğu Seti", "2 parça, yıkanabilir, su tutmaz", "kaplamalı mikrofiber", "antrasit", "gri", "petrol", "bordo", "hardal"),
            mk("Pamuk Paspas Yolluk", "kapı önü + koridor, emici", "dokuma pamuk", "krem", "gri", "lacivert", "vizon", "ormanYesili")
          ]
        },
        nevresim: {
          ad: "Nevresim (Tekli)", olcu: "yatak", gorsel: "nevresim",
          kisa: "Tek parça nevresim, çarşaf ve yastık kılıfı seçenekleri.",
          modeller: [
            mk("Pamuk Nevresim", "nefes alır, her mevsim", "%100 pamuk ranforce", "kar", "buz", "gri", "pudra", "yesilCay"),
            ek(mk("Saten Çarşaf", "ipeksi parlaklık, serin", "pamuk saten", "krem", "vizon", "petrol", "gulKurusu", "gri"), { olcuSecenek: {} }),
            mk("Yıkanmış Yumuşak Nevresim", "taş yıkama, buruşuk-şık", "yıkanmış pamuk", "vizon", "haki", "gri", "pudra", "buz"),
            ek(mk("Yastık Kılıfı Seti", "2'li, gizli düğmeli", "pamuk ranforce", "kar", "gri", "petrol", "bordo", "krem"), { olcu: "yalniz-adet" })
          ]
        },
        "nevresim-takimi": {
          ad: "Nevresim Takımı", olcu: "yatak", gorsel: "nevresim",
          kisa: "Çift ve tek kişilik komple takımlar (nevresim + çarşaf + kılıf).",
          modeller: [
            mk("Düz Renk Takım", "sade, iki renk kombinli", "pamuk ranforce", "gri", "petrol", "vizon", "pudra", "ormanYesili"),
            mk("Desenli Pamuk Takım", "çiçek/geometrik baskı", "%100 pamuk", "krem", "buz", "gulKurusu", "hardal", "yesilCay"),
            mk("Saten Çeyiz Takımı", "nakış detaylı, kutulu", "pamuk saten", "kar", "pudra", "altin", "vizon", "lacivert"),
            ek(mk("Çift Kişilik Uyku Seti", "nevresim + çarşaf + 4 kılıf", "ranforce pamuk", "petrol", "antrasit", "bordo", "haki", "gri"), { kisi: "cift" }),
            ek(mk("Çocuk Nevresim Takımı", "neşeli desen, tek kişilik", "yumuşak pamuk", "buz", "mint", "somon", "safran", "lila"), { kisi: "tek" })
          ]
        },
        battaniye: {
          ad: "Battaniye", olcu: "yatak", gorsel: "battaniye",
          kisa: "Tv keyfi ve yatak üstü için peluş, pamuk ve tek/çift boy.",
          modeller: [
            mk("Peluş Battaniye", "çift taraflı, tüy bırakmaz", "mikro peluş", "gri", "vizon", "petrol", "pudra", "antrasit"),
            mk("Pamuk Örme Battaniye", "yazlık, hafif, saçaklı", "örme pamuk", "krem", "buz", "yesilCay", "gulKurusu", "gri"),
            ek(mk("Kadife Tv Battaniyesi", "tek kişilik, sıcak", "flanel kadife", "bordo", "lacivert", "ormanYesili", "hardal", "kahve"), { kisi: "tek" }),
            ek(mk("Çift Kişilik Battaniye", "geniş, yatak üstü", "mikrofiber peluş", "vizon", "gri", "antrasit", "petrol", "krem"), { kisi: "cift" })
          ]
        },
        yorgan: {
          ad: "Yorgan", olcu: "yatak", gorsel: "yorgan",
          kisa: "Yazlık, dört mevsim ve kışlık elyaf/pamuk yorganlar.",
          modeller: [
            mk("Dört Mevsim Yorgan", "orta dolgu, tüm yıl", "silikon elyaf dolgu", "kar", "krem", "gri", "buz", "pudra"),
            mk("Kışlık Sıcak Yorgan", "yüksek dolgu, ısı tutar", "mikrofiber elyaf", "kar", "gri", "vizon", "petrol", "krem"),
            mk("Yazlık İnce Yorgan", "hafif, nefes alır", "pamuklu elyaf", "kar", "buz", "yesilCay", "somon", "gri"),
            ek(mk("Çift Kişilik Yorgan", "geniş, dikişli kanal dolgu", "silikon elyaf", "kar", "krem", "gri", "vizon", "buz"), { kisi: "cift" })
          ]
        }
      }
    }
  };

  /* =====================================================================
     AÇIKLAMA + ÖZELLİK ÜRETİCİLERİ (kategoriye göre)
     ===================================================================== */

  function ozellikPerde(tur, m) {
    const isik = {
      tul: "Yüksek — ışığı yumuşatır, mahremiyet orta",
      guneslik: "Orta — güneşi süzer, gündüz kullanımına uygun",
      fon: "Düşük — dekoratif kapatma, tülle birlikte kullanılır",
      zebra: "Ayarlanabilir — şeritler kaydıkça açık/kapalı",
      stor: "Modele göre değişir (düz / karartma)",
      cambalkon: "Ayarlanabilir — plise yukarı-aşağı",
      rustik: "Askı sistemidir; ışığı takılan perde belirler"
    }[tur];
    return [
      { etiket: "Ürün tipi", deger: KATALOG.perde.turler[tur].ad },
      { etiket: "Malzeme", deger: m.malzeme },
      { etiket: "Tarz", deger: m.uslup.charAt(0).toUpperCase() + m.uslup.slice(1) },
      { etiket: "Işık geçirgenliği", deger: isik },
      { etiket: "Ölçü", deger: "Pencerenize özel — en (cm) ve boy (cm) alınır" },
      { etiket: "Montaj", deger: tur === "rustik" ? "Rustik boru + halka" : (tur === "cambalkon" ? "Cam profile raylı montaj" : "Korniş / rustik uyumlu") },
      { etiket: "Bakım", deger: "30°C hassas yıkama, düşük ısı ütü" },
      { etiket: "Renk seçenekleri", deger: m.renkler.map(r => r.ad).join(", ") }
    ];
  }

  function ozellikHali(tur, m) {
    const hav = {
      "kislik": "Yüksek hav (18–35 mm) — sıcak tutar",
      "yazlik": "İnce / havsız (4–8 mm) — serin ve hafif",
      "mevsimlik": "Orta hav (10–14 mm) — dört mevsim",
      "hazir-6m2": "Orta hav — standart ölçülerde hazır",
      "yatak-odasi": "Yumuşak orta/yüksek hav — ayağa konforlu"
    }[tur];
    const olculer = tur === "hazir-6m2"
      ? "160×230 cm ve 200×290 cm (hazır)"
      : "80×150, 120×180, 160×230, 200×290, 240×340 cm ve yolluk";
    return [
      { etiket: "Ürün tipi", deger: KATALOG.hali.turler[tur].ad },
      { etiket: "İplik / malzeme", deger: m.malzeme },
      { etiket: "Desen / tarz", deger: m.uslup.charAt(0).toUpperCase() + m.uslup.slice(1) },
      { etiket: "Hav yüksekliği", deger: hav },
      { etiket: "Taban", deger: "Kaymaz jel / dokuma taban" },
      { etiket: "Ölçüler", deger: olculer },
      { etiket: "Kullanım", deger: tur === "yatak-odasi" ? "Yatak odası" : "Salon, oturma odası, koridor" },
      { etiket: "Bakım", deger: "Elektrikli süpürge; noktasal leke temizliği, makinede yıkanabilen modeller mevcut" },
      { etiket: "Renk seçenekleri", deger: m.renkler.map(r => r.ad).join(", ") }
    ];
  }

  function ozellikZuccaciye(tur, m) {
    const parca = {
      caydanlik: "2 parça (üst demlik + alt ısıtıcı)",
      bardak: "6'lı / 12'li kutu",
      "fincan-takimi": "12 parça (6 fincan + 6 tabak)",
      bicak: "3–6 parça set",
      "tencere-tava": "3–9 parça set"
    }[tur];
    return [
      { etiket: "Ürün tipi", deger: KATALOG.zuccaciye.turler[tur].ad },
      { etiket: "Malzeme", deger: m.malzeme },
      { etiket: "Tarz", deger: m.uslup.charAt(0).toUpperCase() + m.uslup.slice(1) },
      { etiket: "Parça sayısı", deger: parca },
      { etiket: "Bulaşık makinesi", deger: tur === "bicak" ? "Elde yıkama önerilir" : "Uygun" },
      { etiket: tur === "tencere-tava" || tur === "caydanlik" ? "Ocak uyumu" : "Kullanım", deger: (tur === "tencere-tava" || tur === "caydanlik") ? "Gazlı, elektrikli, cam seramik ve indüksiyon" : "Günlük ve misafir kullanımı" },
      { etiket: "Renk / kaplama seçenekleri", deger: m.renkler.map(r => r.ad).join(", ") }
    ];
  }

  function ozellikTekstil(tur, m) {
    const olcu = {
      havlu: "30×50, 50×90, 70×140, 90×150 cm",
      "bornoz-takimi": "S–M–L–XL / takımda 2 bornoz + 2 havlu",
      "yatak-ortusu": "Tek kişilik 180×240, çift kişilik 240×260 cm",
      "koltuk-ortusu": "Tekli 70×150, ikili 180×280, üçlü 210×320, köşe uyumlu",
      "hali-ortusu": "80×150, 100×200, 120×180 cm ve metrajlı yolluk",
      nevresim: "Tek kişilik ve çift kişilik parça seçenekleri",
      "nevresim-takimi": "Tek kişilik (3 parça), çift kişilik (4–6 parça)",
      battaniye: "Tek kişilik 150×200, çift kişilik 200×220 cm",
      yorgan: "Tek kişilik 155×215, çift kişilik 195×215 cm"
    }[tur];
    return [
      { etiket: "Ürün tipi", deger: KATALOG["ev-tekstil"].turler[tur].ad },
      { etiket: "Kumaş / dolgu", deger: m.malzeme },
      { etiket: "Tarz", deger: m.uslup.charAt(0).toUpperCase() + m.uslup.slice(1) },
      { etiket: "Ölçü seçenekleri", deger: olcu },
      { etiket: "Yıkama", deger: "40°C makinede yıkanabilir, düşük ısı kurutma" },
      { etiket: "Renk seçenekleri", deger: m.renkler.map(r => r.ad).join(", ") }
    ];
  }

  // Ölçü yardımcısının seçenekleri. "yatak" türlerinde tek/çift kişilik ölçü, "secim" türlerinde liste.
  const OLCU_SECENEK = {
    "yatak-ortusu": { tek: "180×240 cm", cift: "240×260 cm" },
    nevresim: { tek: "160×220 cm", cift: "200×220 cm" },
    "nevresim-takimi": { tek: "160×220 cm (3 parça)", cift: "200×220 cm (4–6 parça)" },
    battaniye: { tek: "150×200 cm", cift: "200×220 cm" },
    yorgan: { tek: "155×215 cm", cift: "195×215 cm" },
    havlu: { etiket: "Ölçü", liste: ["Yüz havlusu 50×90 cm", "Banyo havlusu 70×140 cm", "Büyük banyo 90×150 cm", "El havlusu 30×50 cm"] },
    "bornoz-takimi": { etiket: "Beden", liste: ["S", "M", "L", "XL", "Karışık (takım)"] },
    "koltuk-ortusu": { etiket: "Koltuk", liste: ["Tekli (70×150 cm)", "İkili (180×280 cm)", "Üçlü (210×320 cm)", "Köşe takımı"] },
    "hali-ortusu": { etiket: "Ölçü", liste: ["80×150 cm", "100×200 cm", "120×180 cm", "Metrajlı yolluk (istenen boyda)"] }
  };

  // "-dır" ekini son ünlüye ve son harfe göre çekimler: perde → perdedir, halı → halıdır
  function dirEki(kelime) {
    const sonUnlu = (kelime.match(/[aeıioöuü](?=[^aeıioöuü]*$)/) || ["e"])[0];
    const unlu = { a: "ı", ı: "ı", e: "i", i: "i", o: "u", u: "u", ö: "ü", ü: "ü" }[sonUnlu];
    const sert = /[fstkçşhp]$/.test(kelime);
    return kelime + (sert ? "t" : "d") + unlu + "r";
  }

  function aciklamaMetni(katKey, turKey, tur, m) {
    const renkAdlari = m.renkler.map(r => r.ad).join(", ");
    if (katKey === "perde") {
      return `${m.ad}, ${m.malzeme} kullanılarak üretilmiş ${m.uslup} bir ${dirEki(tur.ad.toLocaleLowerCase("tr"))}. ` +
        `Pencerenizin ölçüsüne (en ve boy) göre dikilir; pile sıklığı ve model detayları isteğinize göre ayarlanır. ` +
        `${renkAdlari} renk seçenekleriyle mevcuttur. ` + (window.ALTINDAG.kesifVar()
          ? `Mağazamızda kumaşa dokunabilir, ışıkta rengini görebilir ve ücretsiz keşif isteyebilirsiniz.`
          : `Mağazamızda kumaşa dokunabilir ve ışıkta rengini görebilirsiniz.`);
    }
    if (katKey === "hali") {
      return `${m.ad}, ${m.malzeme} ipliğiyle dokunmuş ${m.uslup} bir halıdır. ` +
        `Kaymaz tabanı sayesinde zeminde sabit durur; kenarları overlok ile kapatılır. ` +
        `${renkAdlari} renkleriyle ve farklı ebatlarla sunulur. Odanızın ölçüsünü söyleyin, size en uygun boyu birlikte belirleyelim.`;
    }
    if (katKey === "zuccaciye") {
      return `${m.ad}, ${m.malzeme} malzemeden üretilmiş ${m.uslup} bir üründür. ` +
        `Günlük kullanıma ve misafir sofralarına uygundur; sağlam yapısıyla uzun ömürlüdür. ` +
        `${renkAdlari} seçenekleriyle mevcuttur. Set içeriği ve parça adedi mağazamızdan teyit edilebilir.`;
    }
    return `${m.ad}, ${m.malzeme} ile üretilmiş ${m.uslup} bir üründür. ` +
      `Cildinize yumuşak gelen dokusu ve dayanıklı dikişiyle uzun süre ilk günkü gibi kalır. ` +
      `${renkAdlari} renkleriyle ve farklı ölçülerle sunulur. Çeyiz ve hediye paketi yapılır.`;
  }

  /* =====================================================================
     KATALOĞU DÜZ ÜRÜN LİSTESİNE GENİŞLET
     ===================================================================== */
  const urunler = [];
  const kategoriler = [];

  Object.entries(KATALOG).forEach(([katKey, kat]) => {
    const turListe = [];
    Object.entries(kat.turler).forEach(([turKey, tur]) => {
      turListe.push({ key: turKey, ad: tur.ad, kisa: tur.kisa, gorsel: tur.gorsel, modelSayisi: tur.modeller.length });
      tur.modeller.forEach((m, i) => {
        const ozellikler =
          katKey === "perde" ? ozellikPerde(turKey, m) :
          katKey === "hali" ? ozellikHali(turKey, m) :
          katKey === "zuccaciye" ? ozellikZuccaciye(turKey, m) :
          ozellikTekstil(turKey, m);

        urunler.push({
          id: `${katKey}--${turKey}--${slug(m.ad)}`,
          ad: m.ad,
          kategori: katKey,
          kategoriAd: kat.ad,
          tur: turKey,
          turAd: tur.ad,
          uslup: m.uslup,
          malzeme: m.malzeme,
          // perde | perde-duz | rustik | hali | hazir | adet | yatak | yalniz-adet | secim | null (araç yok)
          olcuTipi: m.olcu || tur.olcu,
          olcuSecenek: m.olcuSecenek || OLCU_SECENEK[turKey] || null,
          kisi: m.kisi || null,        // yalnız tek ya da çift kişilik olan modeller
          gorsel: tur.gorsel,          // visuals.js render türü
          renkler: m.renkler,          // [{ad,hex} x5]
          aciklama: aciklamaMetni(katKey, turKey, tur, m),
          ozellikler,
          one: i === 0,                // türün ilk modeli "öne çıkan"
          foto: m.foto || null
        });
      });
    });
    kategoriler.push({ key: katKey, ad: kat.ad, kisa: kat.kisa, ikon: kat.ikon, turler: turListe });
  });

  window.ALTINDAG.katalog = KATALOG;
  window.ALTINDAG.kategoriler = kategoriler;
  // Her ürünün kendi sayfası: urun/<model-adı>.html (araclar/sayfalari-uret.mjs üretir).
  // Aynı model adı iki türde geçerse ikincisinin başına tür adı eklenir.
  const kullanilan = {};
  urunler.forEach(u => {
    let ad = u.id.split("--").pop();
    if (kullanilan[ad]) ad = u.tur + "-" + ad;
    kullanilan[ad] = true;
    u.sayfa = "urun/" + ad + ".html";
  });

  // Sayfa başlığı: "Kadife Fon · Fon Perde — Altındağ | Merkez, Kayseri" (konum config.js'te doluysa)
  window.ALTINDAG.sayfaBasligi = function (metin, markaOnce) {
    const C = window.ALTINDAG_CONFIG || {}, k = C.konum || {};
    const yer = [k.ilce, k.sehir].filter(Boolean).join(", ");
    const govde = markaOnce ? `${C.marka} — ${metin}` : `${metin} — ${C.marka}`;
    return yer ? `${govde} | ${yer}` : govde;
  };

  window.ALTINDAG.urunler = urunler;
  window.ALTINDAG.urunBul = (id) => urunler.find(u => u.id === id) || null;
  window.ALTINDAG.slug = slug;

})();
