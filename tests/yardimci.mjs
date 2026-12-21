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
  const lin = (c) => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
  const parlaklik = (rgb) => { const [r, g, b] = rgb.match(/[\\d.]+/g).map(Number); return .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b); };
  const oran = (on, arka) => { const a = parlaklik(on), b = parlaklik(arka); return +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2); };
  // öğenin görünen arka planı: saydam olmayan ilk ata
  const zemin = (el) => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (c && !/rgba\\(.*, 0\\)$/.test(c) && c !== "transparent") return c; } return "rgb(255, 255, 255)"; };
`;
