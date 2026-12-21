const L = "http://localhost:8090/";
export default [
  { name: "hızlı yardım: aç, WhatsApp düğmesi, Esc ile kapat, odak geri", url: L + "index.html",
    expr: `const bekle = (ms) => new Promise(r => setTimeout(r, ms));
      for (let i = 0; i < 30 && !document.querySelector(".cb-ac"); i++) await bekle(100);
      const b = document.querySelector(".cb-ac"); b.focus(); b.click(); await bekle(500);
      const p = document.getElementById("cbPencere");
      const acik = !p.hidden && b.getAttribute("aria-expanded") === "true";
      const wa = document.getElementById("cbWa").href;
      const baslik = p.querySelector(".cb-bas b").textContent;
      const nokta = !!p.querySelector(".nokta");
      const odakIcerde = p.contains(document.activeElement);
      const canli = document.getElementById("cbAkis").getAttribute("aria-live");
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await bekle(400);
      const kapandi = p.hidden && b.getAttribute("aria-expanded") === "false";
      const odakGeri = document.activeElement === b;
      const r = { acik, wa: wa.startsWith("https://wa.me/") && decodeURIComponent(wa).includes("web siten"), baslik, nokta, odakIcerde, canli, kapandi, odakGeri };
      return { ok: acik && r.wa && baslik === "Hızlı yardım" && !nokta && odakIcerde && canli === "polite" && kapandi && odakGeri, ...r };` },
  { name: "sayfalarda 'chatbot' kelimesi yok", url: L + "iletisim.html",
    expr: `return { ok: !/chatbot/i.test(document.body.innerText) };` },
  { name: "balon rengi yeşil, beyaz simge kontrastı", url: L + "index.html",
    expr: `const bekle = (ms) => new Promise(r => setTimeout(r, ms));
      for (let i = 0; i < 30 && !document.querySelector(".cb-ac"); i++) await bekle(100);
      const s = getComputedStyle(document.querySelector(".cb-ac")); return { ok: s.backgroundColor === "rgb(21, 122, 60)", bg: s.backgroundColor };` }
];
