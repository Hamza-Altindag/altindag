// İlgilendiklerim: kayıtlı renk, sayaç
const L = "http://localhost:8090/";
const ortak = `
  const bekle = (ms) => new Promise(r => setTimeout(r, ms));
  const oku = () => localStorage.getItem("altindag_favoriler");
  // sayfayı aynı kayıtlarla ayrı bir çerçevede yeniden aç
  const ac = async (adres) => { const f = document.createElement("iframe"); f.style.width = "1200px"; f.src = adres; document.body.appendChild(f); await new Promise(r => f.onload = r); await bekle(400); return f.contentDocument; };`;
export default [
  { name: "kayıtlı renk ürün yeniden açılınca silinmez", url: L + "urun/kadife-fon.html",
    expr: ortak + `
      document.querySelector('[data-ri="1"]').click(); document.querySelector("#favEkle").click();
      const once = oku();
      const d = await ac("urun/kadife-fon.html"); const sonra = oku();
      const secili = d.querySelector("#renkler [aria-pressed=true]").getAttribute("aria-label");
      const mesaj = decodeURIComponent(d.querySelector("#bilgiAl").href);
      const r = { once, sonra, secili, renkAdi: d.querySelector("#renkAdi").textContent };
      return { ok: once.includes("Lacivert") && sonra === once && secili === "Lacivert" && r.renkAdi === "Lacivert" && mesaj.includes("(Lacivert)"), ...r };` },
  { name: "listedeki ürünün rengi seçince güncellenir", url: L + "urun/kadife-fon.html",
    expr: ortak + `
      document.querySelector("#favEkle").click(); const ilk = oku();
      document.querySelector('[data-ri="2"]').click(); const son = oku();
      return { ok: ilk.includes("Bordo") && son.includes("Orman Yeşili") && !son.includes("Bordo"), ilk, son };` },
  { name: "karttan eklenen üründe sayfa açılınca renk uydurulmaz", url: L + "katalog.html?kat=perde&tur=fon",
    expr: ortak + `
      document.querySelector('[data-fav="perde--fon--kadife-fon"]').click();
      await ac("urun/kadife-fon.html"); const k = JSON.parse(oku());
      return { ok: k.length === 1 && k[0].renk === null, k };` },
  { name: "listede seçilen renk görünür", url: L + "favoriler.html",
    expr: ortak + `
      localStorage.setItem("altindag_favoriler", JSON.stringify([{ id: "perde--fon--kadife-fon", renk: "Lacivert" }, { id: "hali--kislik--pelus-kislik", renk: null }]));
      dispatchEvent(new CustomEvent("fav-degisti")); await bekle(200);
      const [a, b] = document.querySelectorAll(".kart");
      return { ok: a.innerText.includes("Seçtiğiniz renk: Lacivert") && a.querySelector(".av").style.getPropertyValue("--renk") === "#26314f" && !b.innerText.includes("Seçtiğiniz renk"), a: a.innerText };` },
  { name: "katalogdan çıkmış ürün sayaca girmez", url: L + "favoriler.html",
    expr: ortak + `
      localStorage.setItem("altindag_favoriler", JSON.stringify([{ id: "yok--yok--yok" }, { id: "perde--fon--kadife-fon", renk: "Lacivert" }]));
      dispatchEvent(new CustomEvent("fav-degisti")); await bekle(200);
      const rozet = document.querySelector("[data-fav-say]").textContent, h1 = document.querySelector("h1").textContent;
      return { ok: rozet === "1" && h1.includes("(1)"), rozet, h1 };` }
];
