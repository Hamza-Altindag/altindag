const L = "http://localhost:8090/";
const topla = `
  const bekle = (ms) => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 30 && !document.querySelector(".cb-ac"); i++) await bekle(100);
  document.querySelector(".cb-ac").click(); await bekle(300);
  const linkler = [...document.querySelectorAll('a[href^="https://wa.me"]')].map(a => decodeURIComponent(a.href.split("?text=")[1] || ""));
  const isaretsiz = linkler.filter(m => !/web siteniz/i.test(m));
  const cift = linkler.filter(m => (m.match(/web siteniz/gi) || []).length > 1);`;
const sayfalar = ["index.html", "urunler.html", "katalog.html?kat=perde", "urun.html?id=hali--kislik--desenli-kislik", "urun.html?id=zuccaciye--bardak--ince-belli-cay-bardagi", "hakkimizda.html", "iletisim.html", "favoriler.html", "404.html"];
export default [
  ...sayfalar.map(s => ({ name: "her WhatsApp linkinde 'web siteniz' bir kez: " + s, url: L + s,
    expr: topla + `return { ok: linkler.length > 0 && !isaretsiz.length && !cift.length, adet: linkler.length, isaretsiz, cift };` })),
  { name: "ortak işaret kuralı", url: L + "index.html",
    expr: `const W = ALTINDAG.waIsaret;
      const a = W("Merhaba, bir sorum var:"), b = W("Merhaba, web sitenizdeki ürün"), c = W("Fiyat?");
      return { ok: a === "Merhaba, web sitenizden yazıyorum; bir sorum var:" && b === "Merhaba, web sitenizdeki ürün" && c === "Web sitenizden yazıyorum. Fiyat?", a, b, c };` },
  { name: "ölçü yardımcısı mesajı işaretli", url: L + "urun.html?id=perde--fon--kadife-fon",
    expr: `const bekle = (ms) => new Promise(r => setTimeout(r, ms));
      const en = document.querySelector("#olcuArac input"); en.value = 200; en.dispatchEvent(new Event("input", { bubbles: true })); await bekle(100);
      const w = [...document.querySelectorAll('#olcuArac a[href^="https://wa.me"]')].map(a => decodeURIComponent(a.href));
      return { ok: w.length > 0 && w.every(m => /web siteniz/.test(m)), w };` },
  { name: "favori mesajında ilçe", url: L + "favoriler.html",
    expr: `const bekle = (ms) => new Promise(r => setTimeout(r, ms));
      localStorage.setItem("altindag_favoriler", JSON.stringify([{ id: "perde--fon--kadife-fon", renk: "Lacivert" }]));
      dispatchEvent(new CustomEvent("fav-degisti")); await bekle(200);
      const i = document.getElementById("favIlce"); i.value = "Merkez"; i.dispatchEvent(new Event("input", { bubbles: true }));
      const m = decodeURIComponent(document.getElementById("favWa").href);
      dispatchEvent(new CustomEvent("fav-degisti")); await bekle(100);
      const korundu = document.getElementById("favIlce").value === "Merkez";
      localStorage.removeItem("altindag_favoriler");
      return { ok: m.includes("İlçem: Merkez") && m.includes("Kadife Fon – Fon Perde – Lacivert") && m.includes("web sitenizde") && korundu, m, korundu };` }
];
