// Sayfa üretme betiği: bağımlılık yok, Node 18+.
//
//   npm run sayfalar             → dosyaları yazar
//   node araclar/sayfalari-uret.mjs --kontrol   → yalnız karşılaştırır; fark varsa çıkış kodu 1
//
// Ne üretir:
//   - urun/<model-adı>.html : her ürün için ayrı sayfa. Kendi başlığı, açıklaması ve (site adresi
//     doluysa) link önizleme görseli olur. WhatsApp ve Instagram önizlemeleri JavaScript çalıştırmadığı
//     için bu bilgiler HTML'in içinde hazır durmalı.
//   - Duyuru şeridinin metni (config.js → duyuruSeridi).
//   - Her sayfanın <!-- uret:bas --> bloğu: başlık, açıklama, Open Graph etiketleri; ana sayfada
//     mağaza bilgisi (schema.org HomeGoodsStore).
//   - 404.html'nin <base> etiketi: sitenin kökü (config.js → siteAdresi'nin yolu; boşsa "/").
//   - robots.txt, sitemap.xml (yalnız config.js → siteAdresi doluysa).
//
// Bilgilerin tek kaynağı config.js ve data.js'tir; betik bu dosyaları tarayıcıdaki gibi çalıştırır.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, unlinkSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import vm from "node:vm";

const KOK = fileURLToPath(new URL("..", import.meta.url));
const BAS = "<!-- uret:bas · araclar/sayfalari-uret.mjs yazar, elle değiştirmeyin -->";
const SON = "<!-- /uret:bas -->";

// Sabit sayfalar: başlık (marka hariç) ve açıklama. Haritaya girenler sitemap.xml'e yazılır.
const SAYFALAR = {
  "index.html": { baslik: "Perde, Halı, Züccaciye ve Ev Tekstili", markaOnce: true, harita: true,
    aciklama: "{marka} mağazasının dijital vitrini. Perde, halı, züccaciye ve ev tekstili modellerini inceleyin, renkleri deneyin, beğendiklerinizi WhatsApp'tan sorun." },
  "urunler.html": { baslik: "Ürünler", harita: true,
    aciklama: "Perde, halı, züccaciye ve ev tekstili — {marka}'ın tüm kategorileri ve türleri." },
  "katalog.html": { baslik: "Katalog",
    aciklama: "{marka} ürün kataloğu — türe göre modeller ve renk seçenekleri." },
  "urun.html": { baslik: "Ürün",
    aciklama: "Ürün detayı, özellikler, renk seçenekleri ve fiyat bilgisi." },
  "hakkimizda.html": { baslik: "Hakkımızda", harita: true,
    aciklama: "{marka} mağazası: perde, halı, züccaciye ve ev tekstilinde kalite, doğru ürün ve dürüst fiyat." },
  "iletisim.html": { baslik: "İletişim", harita: true,
    aciklama: "{marka} mağazası iletişim bilgileri: adres, telefon, WhatsApp, çalışma saatleri." },
  "favoriler.html": { baslik: "İlgilendiklerim", gizli: true,
    aciklama: "Beğendiğiniz ürünler burada birikir; hepsini tek mesajla WhatsApp'tan sorun." },
  "404.html": { baslik: "Sayfa bulunamadı", gizli: true }
};
// Önizleme görselleri 640 px sürümdür: WhatsApp büyük dosyalarda (~300 KB üstü) önizleme göstermeyebilir.
const GENEL_GORSEL = "assets/img/urunler/tul-sahne-k.jpg";   // ürün dışı sayfaların önizleme görseli

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const satir = (s) => s.replace(/\r\n/g, "\n");

/* --- sitenin kendi dosyalarını tarayıcıdaki sırayla çalıştır --------------- */
function siteyiYukle(kok, ayar = {}) {
  const window = {};
  const ctx = vm.createContext({ window, console });
  const calistir = (f) => vm.runInContext(readFileSync(join(kok, "assets/js", f), "utf8"), ctx, { filename: f });
  calistir("config.js");
  const C = window.ALTINDAG_CONFIG;
  Object.assign(C, ayar);   // testler ayarları buradan değiştirir; ürün metinleri de ayara baktığı için data.js'ten önce
  calistir("data.js");
  calistir("visuals.js");
  return { C, A: window.ALTINDAG };
}

// Açıklamayı arama sonucuna sığacak uzunlukta, cümle sonunda kes
function kisalt(metin, en = 160) {
  if (metin.length <= en) return metin;
  const cumleler = metin.match(/[^.!?]+[.!?]+/g) || [metin];
  let s = "";
  for (const c of cumleler) { if ((s + c).trim().length > en) break; s += c; }
  return (s.trim() || metin.slice(0, en - 1).replace(/\s+\S*$/, "") + "…");
}

// "Pazartesi – Cumartesi" + "09:00 – 19:00" → "Mo-Sa 09:00-19:00"
const GUN = { pazartesi: "Mo", "salı": "Tu", "çarşamba": "We", "perşembe": "Th", cuma: "Fr", cumartesi: "Sa", pazar: "Su" };
function acikSaat({ gun, saat }) {
  const g = String(gun).toLocaleLowerCase("tr").split(/\s*[–-]\s*/).map(x => GUN[x.trim()]);
  const s = String(saat).match(/(\d{1,2}[:.]\d{2})\s*[–-]\s*(\d{1,2}[:.]\d{2})/);
  if (!g.length || g.some(x => !x) || !s) return null;
  const iki = (t) => t.replace(".", ":").padStart(5, "0");
  return `${g.join("-")} ${iki(s[1])}-${iki(s[2])}`;
}

function magazaBilgisi(C, gorsel) {
  const i = C.iletisim || {}, k = C.konum || {}, sos = C.sosyal || {};
  const veri = {
    "@context": "https://schema.org",
    "@type": "HomeGoodsStore",
    name: C.marka,
    description: C.slogan,
    telephone: i.telefonLink || undefined,
    email: i.eposta || undefined,
    address: { "@type": "PostalAddress", streetAddress: i.adres, addressLocality: k.ilce || undefined, addressRegion: k.sehir || undefined, addressCountry: "TR" },
    openingHours: (i.calismaSaatleri || []).map(acikSaat).filter(Boolean),
    foundingDate: C.kurulusYili ? String(C.kurulusYili) : undefined,
    url: C.siteAdresi || undefined,
    image: gorsel || undefined,
    sameAs: Object.values(sos).filter(Boolean)
  };
  if (!veri.sameAs.length) delete veri.sameAs;
  // </script> kapanışı JSON'un içinde geçemesin
  return JSON.stringify(veri, null, 2).replace(/</g, "\\u003c");
}

// 404 sayfası her adreste (ör. /a/b/c.html) açılabilir; göreli bağlantılar sitenin kökünden çözülmeli
const siteKoku = (C) => C.siteAdresi ? new URL(C.siteAdresi).pathname : "/";

// İçerik güvenlik politikası (CSP). Tarayıcı yalnız sitenin kendi betik, yazı tipi ve görsellerini yükler;
// sayfaya bir şekilde yabancı bir betik ya da satır içi kod girse bile çalışmaz.
//   - style-src 'unsafe-inline': ürün renkleri style="--renk:…" ile verilir.
//   - frame-src: iletişim sayfasındaki harita (config.js → haritaEmbed).
//   - connect-src: hızlı yardım bir yapay zekâ adresine bağlanırsa (config.js → chatbotAI) yalnız o adres.
// Sunucu ayarı istemesin diye <meta> ile verilir (GitHub Pages başlık eklemeye izin vermez).
function politika(C) {
  const ai = C.chatbotAI && C.chatbotAI.aktif && /^https?:/.test(C.chatbotAI.endpoint) && new URL(C.chatbotAI.endpoint).origin;
  return [
    "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data:",
    ai && `connect-src 'self' ${ai}`,
    "frame-src https://www.google.com https://maps.google.com", "object-src 'none'", "base-uri 'self'", "form-action 'self'"
  ].filter(Boolean).join("; ");
}

/* --- <head> bloğu -------------------------------------------------------------- */
function basBlogu(C, A, { baslik, markaOnce, aciklama, adres, gorsel, gizli, tur, ek }) {
  const tam = (yol) => C.siteAdresi ? C.siteAdresi + yol : null;
  const resim = gorsel && tam(gorsel);
  const satirlar = [
    `<meta http-equiv="Content-Security-Policy" content="${politika(C)}">`,   // sonraki her şey için geçerli; ilk satır kalmalı
    `<title>${esc(A.sayfaBasligi(baslik, markaOnce))}</title>`,
    aciklama && `<meta name="description" content="${esc(aciklama)}">`,
    gizli && `<meta name="robots" content="noindex">`,
    ...(gizli ? [] : [
      tam(adres) && `<link rel="canonical" href="${esc(tam(adres))}">`,
      `<meta property="og:type" content="${tur || "website"}">`,
      `<meta property="og:site_name" content="${esc(C.marka)}">`,
      `<meta property="og:locale" content="tr_TR">`,
      `<meta property="og:title" content="${esc(A.sayfaBasligi(baslik, markaOnce))}">`,
      aciklama && `<meta property="og:description" content="${esc(aciklama)}">`,
      tam(adres) && `<meta property="og:url" content="${esc(tam(adres))}">`,
      resim && `<meta property="og:image" content="${esc(resim)}">`,
      resim && `<meta property="og:image:alt" content="${esc(baslik)}">`,
      `<meta name="twitter:card" content="${resim ? "summary_large_image" : "summary"}">`
    ]),
    ...(ek || [])
  ];
  return [BAS, ...satirlar.filter(Boolean), SON].join("\n");
}

function blokDegistir(html, blok, dosya) {
  const a = html.indexOf(BAS), b = html.indexOf(SON);
  if (a < 0 || b < 0) throw new Error(`${dosya}: <!-- uret:bas --> bloğu bulunamadı`);
  return html.slice(0, a) + blok + html.slice(b + SON.length);
}

// Duyuru şeridi HTML'e hazır yazılır: JavaScript sonradan doldurursa (telefonda iki satır) sayfa aşağı kayar.
// app.js aynı metni yine yazar; config değişip betik çalıştırılmazsa doğru metin yine görünür.
function duyuruYaz(A, html, dosya) {
  const metin = A.duyuruMetni();
  const yeni = metin
    ? `<aside class="duyuru" id="duyuru" aria-label="Duyuru"><p class="kap">${esc(metin)}</p></aside>`
    : `<aside class="duyuru" id="duyuru" aria-label="Duyuru" hidden></aside>`;
  const desen = /<aside class="duyuru" id="duyuru"[^>]*>[\s\S]*?<\/aside>/;
  if (!desen.test(html)) throw new Error(`${dosya}: duyuru şeridi (<aside id="duyuru">) bulunamadı`);
  return html.replace(desen, yeni);
}

// Keşif hizmeti kapalıysa keşif bölümleri HTML'de de gizli gelir
const kesifYaz = (A, html) => html.replace(/ data-kesif(?: hidden)?(?=[ >])/g, A.kesifVar() ? " data-kesif" : " data-kesif hidden");

// Ürünün sahne fotoğrafı (kendi fotoğrafı varsa o) — sayfadaki görselle aynı kaynaktan
function urunGorseli(A, u) {
  const m = A.visual.sahne(u, u.renkler[0].hex, { buyuk: false }).match(/src="([^"]+)"/);
  return m ? m[1].replace(/&amp;/g, "&") : GENEL_GORSEL;
}

/* --- hepsini üret: { "yol": "içerik" } -------------------------------------- */
export function uret({ kok = KOK, ayar } = {}) {
  const { C, A } = siteyiYukle(kok, ayar);
  if (C.siteAdresi && !/^https?:\/\/.+\/$/.test(C.siteAdresi)) throw new Error(`config.js → siteAdresi "https://…/" biçiminde olmalı (sonda / ile): ${C.siteAdresi}`);
  const marka = (s) => s && s.replace(/\{marka\}/g, C.marka);
  const cikti = {};

  // 1) sabit sayfaların başlık blokları
  for (const [dosya, s] of Object.entries(SAYFALAR)) {
    const yol = join(kok, dosya);
    const ek = dosya === "index.html"
      ? [`<script type="application/ld+json">\n${magazaBilgisi(C, C.siteAdresi && C.siteAdresi + GENEL_GORSEL)}\n</script>`]
      : dosya === "404.html" ? [`<base href="${esc(siteKoku(C))}">`] : [];
    const blok = basBlogu(C, A, { ...s, aciklama: marka(s.aciklama), adres: dosya === "index.html" ? "" : dosya, gorsel: GENEL_GORSEL, ek });
    cikti[dosya] = kesifYaz(A, duyuruYaz(A, blokDegistir(satir(readFileSync(yol, "utf8")), blok, dosya), dosya));
  }

  // 2) ürün sayfaları: urun.html şablonundan
  const sablon = cikti["urun.html"];
  for (const u of A.urunler) {
    const aciklama = kisalt(u.aciklama);
    const blok = basBlogu(C, A, {
      baslik: `${u.ad} · ${u.turAd}`, aciklama, adres: u.sayfa, gorsel: urunGorseli(A, u), tur: "product",
      // sayfa urun/ klasöründe durur; bütün göreli adresler sitenin köküne göre çözülsün
      ek: [`<base href="../">`]
    });
    let html = blokDegistir(sablon, blok, u.sayfa)
      .replace('<body data-sayfa="urun">', `<body data-sayfa="urun" data-urun="${esc(u.id)}">`)
      // JavaScript gelmeden önce de (ve arama motorunda) ürünün adı ve açıklaması görünsün
      .replace(/<div id="urun-kok">[\s\S]*?<\/div>\n<\/div><\/main>/, `<div id="urun-kok">
  <section class="ic-bas"><div class="kap">
    <span class="etiket">${esc(u.turAd)}</span>
    <h1>${esc(u.ad)}</h1>
    <p class="giris-metin">${esc(u.aciklama)}</p>
  </div></section>
</div></main>`);
    if (!html.includes(`data-urun="${esc(u.id)}"`) || !html.includes(`<h1>${esc(u.ad)}</h1>`)) throw new Error(`${u.sayfa}: urun.html şablonu beklenen biçimde değil`);
    cikti[u.sayfa] = html;
  }

  // 3) robots.txt ve site haritası
  cikti["robots.txt"] = ["User-agent: *", "Allow: /", "",
    C.siteAdresi ? `Sitemap: ${C.siteAdresi}sitemap.xml` : "# Site haritası, config.js → siteAdresi girilip npm run sayfalar çalıştırılınca eklenir.", ""].join("\n");
  if (C.siteAdresi) {
    const adresler = [
      ...Object.entries(SAYFALAR).filter(([, s]) => s.harita).map(([d]) => d === "index.html" ? "" : d),
      ...A.kategoriler.map(k => `katalog.html?kat=${k.key}`),
      ...A.urunler.map(u => u.sayfa)
    ];
    cikti["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      adresler.map(a => `  <url><loc>${esc(C.siteAdresi + a)}</loc></url>`).join("\n") + `\n</urlset>\n`;
  }
  return cikti;
}

/* --- diskle karşılaştır ------------------------------------------------------- */
// Betiğin yönettiği ama artık üretilmeyen dosyalar: silinen ürünlerin sayfaları, adres boşaltılınca sitemap.xml
function fazlalar(kok, cikti) {
  const f = [];
  const klasor = join(kok, "urun");
  if (existsSync(klasor)) for (const d of readdirSync(klasor)) if (d.endsWith(".html") && !cikti["urun/" + d]) f.push("urun/" + d);
  if (existsSync(join(kok, "sitemap.xml")) && !cikti["sitemap.xml"]) f.push("sitemap.xml");
  return f;
}

export function farklar(kok, cikti) {
  const degisen = Object.entries(cikti)
    .filter(([yol, icerik]) => !existsSync(join(kok, yol)) || satir(readFileSync(join(kok, yol), "utf8")) !== icerik)
    .map(([yol]) => yol);
  return { degisen, fazla: fazlalar(kok, cikti) };
}

/* --- komut satırı ------------------------------------------------------------- */
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const kontrol = process.argv.includes("--kontrol");
  const cikti = uret();
  const { degisen, fazla } = farklar(KOK, cikti);
  if (kontrol) {
    if (degisen.length || fazla.length) {
      console.log(`Üretilen sayfalar güncel değil. "npm run sayfalar" çalıştırın.`);
      for (const y of degisen) console.log("  değişecek: " + y);
      for (const y of fazla) console.log("  silinecek: " + y);
      process.exit(1);
    }
    console.log(`Güncel: ${Object.keys(cikti).length} dosya.`);
  } else {
    for (const yol of degisen) {
      mkdirSync(dirname(join(KOK, yol)), { recursive: true });
      // dosya CRLF ile duruyorsa (Windows) öyle kalsın
      const eski = existsSync(join(KOK, yol)) ? readFileSync(join(KOK, yol), "utf8") : "";
      writeFileSync(join(KOK, yol), eski.includes("\r\n") ? cikti[yol].replace(/\n/g, "\r\n") : cikti[yol]);
    }
    for (const yol of fazla) unlinkSync(join(KOK, yol));
    const urun = Object.keys(cikti).filter(y => y.startsWith("urun/")).length;
    console.log(`${urun} ürün sayfası, ${Object.keys(cikti).length - urun} diğer dosya. Yazılan: ${degisen.length}, silinen: ${fazla.length}.`);
  }
}
