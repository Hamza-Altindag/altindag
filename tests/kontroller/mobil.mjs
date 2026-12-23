const L = "http://localhost:8090/";
const bekle = `const bekle = (ms) => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 30 && !document.querySelector(".cb-ac"); i++) await bekle(100);`;
export default [
  { name: "390 px ürün: çubuk görünür, balon üstünde, taşma yok, renk mesajı", url: L + "urun.html?id=perde--fon--kadife-fon", width: 390,
    expr: bekle + `
      const cta = document.querySelector(".mobil-cta"); const cs = getComputedStyle(cta);
      const cr = cta.getBoundingClientRect(); const br = document.querySelector(".cb-ac").getBoundingClientRect();
      document.querySelector('[data-ri="2"]').click(); await bekle(200);
      const href = decodeURIComponent(document.getElementById("ctaWa").href);
      const renk = ALTINDAG.urunBul("perde--fon--kadife-fon").renkler[2].ad;
      const pb = parseFloat(getComputedStyle(document.body).paddingBottom);
      const r = { gorunur: cs.display === "flex" && cs.position === "fixed", altta: Math.round(cr.bottom) === innerHeight,
        balonUstte: br.bottom <= cr.top, renkli: href.includes(renk), bosluk: pb >= cr.height, sw: document.documentElement.scrollWidth,
        yardim: ALTINDAG.yardimMesaji.includes(renk) };
      return { ok: r.gorunur && r.altta && r.balonUstte && r.renkli && r.bosluk && r.sw <= 390 && r.yardim, ...r };` },
  { name: "390 px: başlıkta WhatsApp simgesi, menü düğmesi yanında", url: L + "index.html", width: 390,
    expr: bekle + `
      const w = document.querySelector(".ust-wa"), m = document.querySelector(".menu-ac");
      const wr = w.getBoundingClientRect(), mr = m.getBoundingClientRect();
      return { ok: getComputedStyle(w).display !== "none" && wr.right <= mr.left && Math.abs(wr.top - mr.top) < 2 && w.href.startsWith("https://wa.me/") && document.documentElement.scrollWidth <= 390 };` },
  { name: "masaüstü: çubuk ve başlık simgesi gizli", url: L + "urun.html?id=perde--fon--kadife-fon", width: 1280,
    expr: bekle + `return { ok: getComputedStyle(document.querySelector(".mobil-cta")).display === "none" && getComputedStyle(document.querySelector(".ust-wa")).display === "none" && parseFloat(getComputedStyle(document.body).paddingBottom) === 0 };` },
  { name: "mobil menü: Esc kapatır, durum bildirilir, odak düğmeye döner", url: L + "index.html", width: 390,
    expr: bekle + `
      const btn = document.querySelector(".menu-ac"), nav = document.getElementById("anaNav"), urunler = document.querySelector(".nav-grup > a");
      const durum = () => nav.classList.contains("acik") + "/" + btn.getAttribute("aria-expanded");
      const adim = [durum()], altIlk = urunler.getAttribute("aria-expanded");
      btn.click(); adim.push(durum());
      urunler.click(); const alt = urunler.getAttribute("aria-expanded"), altAcik = getComputedStyle(document.querySelector(".nav-panel")).display;
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); adim.push(durum());
      const odak = document.activeElement === btn;
      btn.click(); const wa = nav.querySelector("a.btn.wa"); wa.addEventListener("click", e => e.preventDefault()); wa.click(); adim.push(durum());
      return { ok: adim.join() === "false/false,true/true,false/false,false/false" && odak && altIlk === "false" && alt === "true" && altAcik === "grid", adim, odak, altIlk, alt, altAcik };` },
  { name: "masaüstünde \"Ürünler\" normal bağlantı: açılır menü durumu bildirilmez", url: L + "index.html",
    expr: `const a = document.querySelector(".nav-grup > a"); return { ok: !a.hasAttribute("aria-expanded") && a.getAttribute("href") === "urunler.html", a: a.outerHTML };` },
  { name: "ürün dışı sayfada çubuk yok", url: L + "katalog.html?kat=hali", width: 390,
    expr: bekle + `return { ok: !document.querySelector(".mobil-cta") && !document.body.classList.contains("cta-var") };` }
];
