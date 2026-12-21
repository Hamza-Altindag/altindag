const L = "http://localhost:8090/";
const yuklendi = `
  const bekle = (ms) => new Promise(r => setTimeout(r, ms));
  const imgs = () => [...document.querySelectorAll(".av img")];
  for (const i of imgs()) { i.loading = "eager"; }
  for (let t = 0; t < 40 && imgs().some(i => !i.complete); t++) await bekle(250);
  const bozuk = imgs().filter(i => !i.naturalWidth).map(i => i.getAttribute("src"));`;
export default [
  { name: "111 ürünün tüm görsel dosyaları var (kart, büyük, önizleme)", url: L + "index.html",
    expr: `const V = ALTINDAG.visual; const dosyalar = new Set();
      for (const u of ALTINDAG.urunler) for (const o of [{}, { scene: false }, { buyuk: true }, { scene: false, buyuk: true }])
        V.urun(u, u.renkler[0].hex, o).replace(/src="([^"]+)"/g, (_, s) => dosyalar.add(s));
      const eksik = [];
      for (const d of dosyalar) { const r = await fetch(d, { method: "HEAD" }); if (!r.ok) eksik.push(d); }
      return { ok: !eksik.length && ALTINDAG.urunler.length === 111, dosya: dosyalar.size, eksik };` },
  { name: "katalog sayfası: kartlar küçük fotoğraf, temsili notu", url: L + "katalog.html?kat=ev-tekstil",
    expr: yuklendi + `
      const kartlar = document.querySelectorAll(".kart .kart-gorsel img").length;
      const notlar = document.querySelectorAll(".kart .av-not").length;
      const kucuk = imgs().every(i => i.getAttribute("src").endsWith("-k.jpg"));
      return { ok: !bozuk.length && kartlar > 0 && notlar === kartlar && kucuk, kartlar, bozuk };` },
  { name: "eski SVG çizim kalmadı", url: L + "index.html",
    expr: yuklendi + `return { ok: !document.querySelector("svg.av, .av svg") && !bozuk.length, bozuk };` },
  { name: "ürün sayfası: renk seçimi önizlemeyi boyar", url: L + "urun.html?id=perde--fon--kadife-fon",
    expr: `const bekle = (ms) => new Promise(r => setTimeout(r, ms));
      const once = document.querySelector("#sahne .av").className;
      document.querySelector('[data-ri="1"]').click(); await bekle(300);
      const av = document.querySelector("#sahne .av");
      const renk = av.style.getPropertyValue("--renk"); const beklenen = ALTINDAG.urunBul("perde--fon--kadife-fon").renkler[1].hex;
      const buyuk = !av.querySelector("img").getAttribute("src").endsWith("-k.jpg");
      return { ok: once === "av" && av.classList.contains("av-boya") && renk === beklenen && buyuk, once, renk, beklenen, buyuk };` },
  { name: "züccaciye: boyama yok, küçük görseller yok, not var", url: L + "urun.html?id=zuccaciye--caydanlik--bakir-gorunumlu-caydanlik",
    expr: `return { ok: !document.querySelector("#sahne .av-boya") && !document.querySelector("#thumbs") && document.querySelector("#sahneArac").textContent.includes("temsilidir") };` },
  { name: "zebra: tek görünüm, renkle boyanır", url: L + "urun.html?id=perde--zebra--klasik-zebra",
    expr: `return { ok: !!document.querySelector("#sahne .av-boya") && !document.querySelector("[data-oda]") };` },
  { name: "foto alanı olan model mağaza fotoğrafını renk sırasıyla gösterir", url: L + "urun.html?id=perde--tul--" ,
    expr: `const u = ALTINDAG.urunler.find(x => x.gorsel === "tul");
      u.foto = ["assets/img/urunler/bardak.jpg", "assets/img/urunler/fincan.jpg"];
      const a = ALTINDAG.visual.urun(u, "#fff", { renkIndex: 1 }), b = ALTINDAG.visual.urun(u, "#fff", { renkIndex: 4 });
      return { ok: a.includes("fincan.jpg") && b.includes("fincan.jpg") && !a.includes("Temsili") && !ALTINDAG.visual.boyanir(u) };` },
  { name: "390 px: ürün sayfası taşmıyor", url: L + "urun.html?id=hali--kislik--desenli-kislik", width: 390,
    expr: `return { ok: document.documentElement.scrollWidth <= 390, sw: document.documentElement.scrollWidth };` }
];
