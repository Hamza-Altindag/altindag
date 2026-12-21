const L = "http://localhost:8090/";
const say = (beklenen) => `const s = { kart: document.querySelectorAll(".kart").length, rozet: document.querySelectorAll(".rozet").length, sayac: [...document.querySelectorAll(".hero-sayac b")].map(b => b.textContent).join("/") };
  const b = ${JSON.stringify(beklenen)}; return { ok: Object.keys(b).every(k => s[k] === b[k]), ...s };`;
export default [
  { name: "ana sayfa: 8 vitrin kartı, 8 rozet, sayaç 4/26/111", url: L + "index.html", expr: say({ kart: 8, rozet: 8, sayac: "4/26/111" }) },
  { name: "ürünler: aynı 8 vitrin ürünü", url: L + "urunler.html", expr: say({ kart: 8, rozet: 8 }) },
  { name: "katalog perde: 31 kart, yalnız 2 rozet", url: L + "katalog.html?kat=perde", expr: say({ kart: 31, rozet: 2 }) },
  { name: "katalog züccaciye: 2 rozet", url: L + "katalog.html?kat=zuccaciye", expr: say({ rozet: 2 }) },
  { name: "vitrinde olmayan kimlik atlanır", url: L + "index.html", expr: `ALTINDAG_CONFIG.vitrin = ["yok--boyle--urun", "perde--tul--ada-tul"]; return { ok: ALTINDAG.vitrin().length === 1 };` },
  { name: "liste yoksa yedek: 8 ürün", url: L + "index.html", expr: `delete ALTINDAG_CONFIG.vitrin; return { ok: ALTINDAG.vitrin().length === 8 };` }
];
