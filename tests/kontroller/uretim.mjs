const L = "http://localhost:8090/";
export default [
  { name: "üretilmiş sayfa: ürün çizilir, varlıklar yüklenir", url: L + "urun/kadife-fon.html", wait: 1500,
    expr: `const h = document.querySelector(".urun-bilgi h1"); const css = getComputedStyle(document.body).fontFamily;
      const bozuk = [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src);
      return { ok: !!h && h.textContent === "Kadife Fon" && /Inter/.test(css) && !bozuk.length && document.title.startsWith("Kadife Fon"), h: h && h.textContent, bozuk, title: document.title };` },
  { name: "üretilmiş sayfa: menü linkleri kökten çözülür", url: L + "urun/kadife-fon.html", wait: 1500,
    expr: `const a = document.querySelector('.ana-nav a[href="iletisim.html"]'); const k = document.querySelector(".kart h3 a");
      return { ok: a.href === "${L}iletisim.html" && k.href.startsWith("${L}urun/") , iletisim: a.href, kart: k.href };` },
  { name: "üretilmiş sayfa: İçeriğe geç ana sayfaya gitmez", url: L + "urun/kadife-fon.html", wait: 1500,
    expr: `document.querySelector(".atla").click(); await new Promise(r => setTimeout(r, 300));
      return { ok: location.pathname === "/urun/kadife-fon.html" && document.activeElement.tagName === "MAIN", yol: location.pathname };` },
  { name: "kartlar üretilmiş sayfalara gider", url: L + "katalog.html?kat=hali", wait: 1200,
    expr: `const h = [...document.querySelectorAll(".kart h3 a")].map(a => a.getAttribute("href")); return { ok: h.length > 0 && h.every(x => /^urun\\/[a-z0-9-]+\\.html$/.test(x)), ornek: h.slice(0, 2) };` },
  { name: "eski adres hâlâ çalışır", url: L + "urun.html?id=perde--fon--kadife-fon", wait: 1200,
    expr: `const h = document.querySelector(".urun-bilgi h1"); return { ok: !!h && h.textContent === "Kadife Fon" };` },
  { name: "sayfası olmayan ürün: 404 yönlendirir", url: L + "urun/olmayan-model.html", wait: 2000,
    expr: `return { ok: location.pathname === "/urun.html" && location.search === "?sayfa=olmayan-model" && /bulunamadı/.test(document.body.innerText), yer: location.pathname + location.search };` },
  { name: "?sayfa= ile ürün bulunur", url: L + "urun.html?sayfa=kadife-fon", wait: 1200,
    expr: `const h = document.querySelector(".urun-bilgi h1"); return { ok: !!h && h.textContent === "Kadife Fon" };` },
  { name: "ana sayfa: mağaza bilgisi JSON olarak okunur", url: L + "index.html", wait: 800,
    expr: `const j = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
      return { ok: j["@type"] === "HomeGoodsStore" && j.telephone === ALTINDAG_CONFIG.iletisim.telefonLink && j.openingHours.length === 2, saat: j.openingHours };` }
];
