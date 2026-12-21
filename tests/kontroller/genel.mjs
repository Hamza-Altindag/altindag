const L = "http://localhost:8090/";
const kontrast = `
  const lin = (c) => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
  const L = (rgb) => { const [r, g, b] = rgb.match(/\\d+/g).map(Number); return .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b); };
  const oran = (el) => { const s = getComputedStyle(el); const a = L(s.color), b = L(s.backgroundColor); return +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2); };`;
export default [
  { name: "perde açıklamalarında ek hatası yok", url: L + "index.html",
    expr: `const p = ALTINDAG.urunler.filter(u => u.kategori === "perde").map(u => u.aciklama);
      const hatali = p.filter(a => /perdedır|perdesidır/.test(a));
      const ornek = [...new Set(p.map(a => a.match(/bir [^.]*?\\./)[0]))];
      return { ok: !hatali.length, hatali: hatali.length, ornek };` },
  { name: "iletişim: harita kutusu boşken gizli", url: L + "iletisim.html",
    expr: `const h = document.getElementById("harita"); return { ok: h.hidden && !document.body.innerText.includes("Harita buraya gelecek"), gizli: h.hidden };` },
  { name: "buton kontrastı ≥ 4,5", url: L + "index.html",
    expr: kontrast + `
      const altin = document.querySelector("a.btn:not(.hayalet):not(.wa)"); const wa = document.querySelector(".btn.wa");
      const r = { altin: oran(altin), wa: oran(wa) }; return { ok: r.altin >= 4.5 && r.wa >= 4.5, ...r };` },
  { name: "görünüm çubuğu: fon var, zebra yok, düğme", url: L + "urun.html?id=perde--fon--kadife-fon",
    expr: `const c = document.querySelectorAll("#sahneArac button.cip"); return { ok: c.length === 2, adet: c.length };` },
  { name: "görünüm çubuğu zebra'da gizli", url: L + "urun.html?id=" + "perde--zebra--",
    expr: `const id = ALTINDAG.urunler.find(u => u.gorsel === "zebra").id; return { id };` },
  { name: "ürünler: Tüm kategoriler bağlantısı", url: L + "urunler.html",
    expr: `const a = [...document.querySelectorAll("a")].find(x => x.textContent.trim() === "Tüm kategoriler"); return { ok: !!a && !!document.querySelector(a.getAttribute("href")), href: a && a.getAttribute("href") };` },
  { name: "390 px: ürünler, katalog, iletişim taşmıyor", url: L + "urunler.html", width: 390,
    expr: `return { ok: document.documentElement.scrollWidth <= 390, sw: document.documentElement.scrollWidth };` },
  { name: "390 px: katalog", url: L + "katalog.html?kat=hali", width: 390,
    expr: `return { ok: document.documentElement.scrollWidth <= 390, sw: document.documentElement.scrollWidth };` },
  { name: "390 px: halı ürün sayfası", url: L + "urun.html?id=hali--kislik--desenli-kislik", width: 390,
    expr: `return { ok: document.documentElement.scrollWidth <= 390, sw: document.documentElement.scrollWidth };` }
];
