// Testlerin ortak parçaları.

// Her türden bir örnek: 9 sayfa (urun.html iki farklı ürünle)
export const SAYFALAR = [
  ["ana sayfa", "index.html"],
  ["ürünler", "urunler.html"],
  ["katalog", "katalog.html?kat=perde"],
  ["ürün (perde)", "urun.html?id=perde--fon--kadife-fon"],
  ["ürün (halı)", "urun.html?id=hali--kislik--desenli-kislik"],
  ["ürün (üretilmiş sayfa)", "urun/kadife-fon.html"],
  ["hakkımızda", "hakkimizda.html"],
  ["iletişim", "iletisim.html"],
  ["ilgilendiklerim", "favoriler.html"],
  ["ilgilendiklerim (dolu)", "favoriler.html", { favoriler: [{ id: "perde--fon--kadife-fon", renk: "Lacivert" }, { id: "hali--kislik--desenli-kislik", renk: null }] }],
  ["404", "404.html"]
];

// Sayfaya gitmeden önce: istenirse favori listesini doldur
export async function ac(page, adres, ayar = {}) {
  if (ayar.favoriler) {
    await page.addInitScript((liste) => localStorage.setItem("altindag_favoriler", JSON.stringify(liste)), ayar.favoriler);
  }
  await page.goto(adres);
  await hazirla(page);
}

// Sayfa çizilsin, kaydırınca beliren bölümler açılsın, görseller yüklensin
export async function hazirla(page) {
  await page.waitForLoadState("load");
  await page.evaluate(async () => {
    document.querySelectorAll(".anim-yuksel").forEach(e => e.classList.add("gorunur"));
    document.querySelectorAll("img").forEach(i => { i.loading = "eager"; });
    for (let t = 0; t < 40 && [...document.images].some(i => !i.complete); t++) await new Promise(r => setTimeout(r, 100));
  });
}

// WCAG göreli parlaklık ve kontrast oranı (tarayıcıda çalışır)
export const KONTRAST_JS = `
  // "rgb(…)", "rgba(…)" ve "color(srgb 0–1 … / a)" → [r, g, b, a] (0–255)
  const renk = (c) => {
    const p = (c.match(/[\\d.]+/g) || []).map(Number);
    const k = /^color\\(srgb/.test(c) ? 255 : 1;
    return p.length < 3 ? null : [p[0] * k, p[1] * k, p[2] * k, p.length > 3 ? p[3] : 1];
  };
  const karistir = ([R, G, B, a], [r, g, b]) => [R * a + r * (1 - a), G * a + g * (1 - a), B * a + b * (1 - a)];
  const lin = (c) => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
  const parlaklik = (c) => { const [r, g, b] = typeof c === "string" ? renk(c) : c; return .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b); };
  // yazı yarı saydamsa önce zeminle karıştırılır
  const oran = (on, arka) => {
    const z = renk(arka), y = karistir(renk(on), z);
    const a = parlaklik(y), b = parlaklik(z);
    return +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2);
  };
  // öğenin görünen arka planı: yarı saydam katmanlar, altlarındaki ilk opak renkle karıştırılır
  const zemin = (el) => {
    const katman = [];
    for (let e = el; e; e = e.parentElement) {
      const p = renk(getComputedStyle(e).backgroundColor);
      if (!p || p[3] === 0) continue;
      katman.push(p);
      if (p[3] >= 1) break;
    }
    let r = [255, 255, 255];
    for (const k of katman.reverse()) r = karistir(k, r);
    return "rgb(" + r.map(Math.round).join(", ") + ")";
  };
`;
