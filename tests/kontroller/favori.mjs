// İlgilendiklerim: kayıtlı renk, sayaç (sayfadan sayfaya geçenler: favoriler.spec.mjs)
const L = "http://localhost:8090/";
const ortak = `
  const bekle = (ms) => new Promise(r => setTimeout(r, ms));
  const oku = () => localStorage.getItem("altindag_favoriler");`;
export default [
  { name: "listedeki ürünün rengi seçince güncellenir", url: L + "urun/kadife-fon.html",
    expr: ortak + `
      document.querySelector("#favEkle").click(); const ilk = oku();
      document.querySelector('[data-ri="2"]').click(); const son = oku();
      return { ok: ilk.includes("Bordo") && son.includes("Orman Yeşili") && !son.includes("Bordo"), ilk, son };` },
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
