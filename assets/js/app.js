/* ============================================================================
   ALTINDAĞ — ORTAK UYGULAMA KATMANI
   Menü + footer enjeksiyonu, mobil menü, favoriler, WhatsApp linki, animasyon.
   ========================================================================== */
(function () {
  "use strict";
  const CFG = window.ALTINDAG_CONFIG;
  const A = window.ALTINDAG = window.ALTINDAG || {};

  // JS çalışıyor → animasyonlu giriş devreye girsin (JS yoksa içerik direkt görünür).
  document.documentElement.classList.add("js");

  /* --- yardımcılar --------------------------------------------------- */
  const esc = A.esc;   // data.js'te tanımlı, bütün dosyalar bunu kullanır
  const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  // Siteden gelen sohbetler sayılabilsin diye her hazır mesajda "web siteniz" geçer;
  // geçmiyorsa "Merhaba," sonrasına "web sitenizden yazıyorum;" eklenir.
  A.waIsaret = function (mesaj) {
    if (!mesaj || /web siteniz/i.test(mesaj)) return mesaj;
    return /^merhaba,\s*/i.test(mesaj)
      ? mesaj.replace(/^merhaba,\s*/i, "Merhaba, web sitenizden yazıyorum; ")
      : "Web sitenizden yazıyorum. " + mesaj;
  };
  A.wa = function (mesaj) {
    mesaj = A.waIsaret(mesaj);
    const num = (CFG.iletisim.whatsapp || "").replace(/\D/g, "");
    return "https://wa.me/" + num + (mesaj ? "?text=" + encodeURIComponent(mesaj) : "");
  };
  // WhatsApp konuşma balonu simgesi (butonlarda ortak)
  A.waIkon = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 00-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1012 2zm0 2a8 8 0 11-4.1 14.9l-.3-.2-2.8.8.8-2.7-.2-.3A8 8 0 0112 4zm-3.2 4.3c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.5l-.5.6c-.1.1-.2.3 0 .5.5.9 1.3 1.7 2.3 2.2.2.1.4.1.5-.1l.6-.7c.1-.2.3-.2.5-.1l1.6.8c.2.1.3.2.3.4 0 .9-.7 1.7-1.6 1.8-.6.1-1.3 0-2.6-.6-1.8-.8-3.2-2.5-3.6-3.3-.4-.8-.5-1.5-.4-2 .1-.8.6-1.6 1.2-2z"/></svg>`;
  // Hızlı yardım penceresindeki WhatsApp düğmesinin mesajı (ürün sayfası ürüne göre değiştirir)
  A.yardimMesaji = "Merhaba, web sitenizden yazıyorum; bilgi almak istiyorum.";
  A.bilgiAlMesaj = function (urun, renkAd) {
    return CFG.bilgiAl.mesajSablonu.replace("{urun}", urun.ad + " – " + urun.turAd).replace("{renk}", renkAd || (urun.renkler[0] && urun.renkler[0].ad) || "");
  };
  A.bilgiAlLink = (urun, renkAd) => A.wa(A.bilgiAlMesaj(urun, renkAd));

  /* --- FAVORİLER ---------------------------------------------------- */
  const FKEY = "altindag_favoriler";
  // Kayıt biçimi: [{ id, renk }]. Eski sürüm yalnız id dizisi tutuyordu; okurken dönüştürülür.
  const fav = A.fav = {
    kayitlar() {
      let a;
      try { a = JSON.parse(localStorage.getItem(FKEY) || "[]"); } catch (e) { a = []; }
      return Array.isArray(a) ? a.map(x => typeof x === "string" ? { id: x, renk: null } : x).filter(x => x && x.id) : [];
    },
    list() { return this.kayitlar().map(x => x.id); },
    renk(id) { const k = this.kayitlar().find(x => x.id === id); return k ? k.renk : null; },
    _save(a) { try { localStorage.setItem(FKEY, JSON.stringify(a)); } catch (e) {} window.dispatchEvent(new CustomEvent("fav-degisti")); },
    has(id) { return this.list().indexOf(id) > -1; },
    // katalogdan çıkmış bir ürün listede görünmez, sayaca da girmez
    count() { return this.list().filter(A.urunBul).length; },
    toggle(id, renk) {
      const a = this.kayitlar(); const i = a.findIndex(x => x.id === id);
      if (i > -1) a.splice(i, 1); else a.push({ id, renk: renk || null });
      this._save(a); return i === -1;
    },
    renkAyarla(id, renk) {
      const a = this.kayitlar(); const k = a.find(x => x.id === id);
      if (k && k.renk !== renk) { k.renk = renk; this._save(a); }
    },
    clear() { this._save([]); }
  };

  /* --- MENÜ -------------------------------------------------------- */
  const dagIkon = `<svg class="dag" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 20L9 6l4 7 3-4 6 11H2z" fill="#b8893b"/><path d="M9 6l4 7 3-4-2.5-1.8L9 6z" fill="#93691f"/></svg>`;

  function navPanel() {
    const kats = (A.kategoriler || []);
    return kats.map(k => `
      <div class="baslik">${esc(k.ad)}</div>
      ${k.turler.map(t => `<a href="katalog.html?kat=${k.key}&tur=${t.key}">${esc(t.ad)}</a>`).join("")}
      <a class="tumu" href="katalog.html?kat=${k.key}">Tüm ${esc(k.ad)} →</a>
    `).join("");
  }

  function buildHeader() {
    const sayfa = document.body.dataset.sayfa || "";
    const header = el(`
<header class="ust">
  <a class="atla" href="#icerik">İçeriğe geç</a>
  <div class="kap ust-ic">
    <a class="logo" href="index.html">${dagIkon}${esc(CFG.marka)}</a>
    <a class="ust-wa" href="${A.wa(A.yardimMesaji)}" target="_blank" rel="noopener" aria-label="WhatsApp'tan yaz">${A.waIkon}</a>
    <button class="menu-ac" aria-label="Menü" aria-expanded="false" aria-controls="anaNav">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
    </button>
    <nav class="ana-nav" id="anaNav">
      <a href="index.html" ${sayfa === "ana" ? 'aria-current="page"' : ""}>Ana Sayfa</a>
      <div class="nav-grup">
        <a href="urunler.html" ${sayfa === "urunler" || sayfa === "katalog" || sayfa === "urun" ? 'aria-current="page"' : ""}>Ürünler</a>
        <div class="nav-panel">${navPanel()}</div>
      </div>
      <a href="hakkimizda.html" ${sayfa === "hakkimizda" ? 'aria-current="page"' : ""}>Hakkımızda</a>
      <a href="iletisim.html" ${sayfa === "iletisim" ? 'aria-current="page"' : ""}>İletişim</a>
      <a href="favoriler.html" class="fav-rozet" ${sayfa === "favoriler" ? 'aria-current="page"' : ""}>İlgilendiklerim <b data-fav-say hidden>0</b></a>
      <a class="btn wa kucuk" href="${A.wa('Merhaba, mağazanız hakkında bilgi almak istiyorum.')}" target="_blank" rel="noopener">WhatsApp</a>
    </nav>
  </div>
</header>`);

    // "İçeriğe geç" bağlantısının hedefi
    const main = document.querySelector("main");
    if (main && !main.id) { main.id = "icerik"; main.tabIndex = -1; }
    header.querySelector(".atla").addEventListener("click", (e) => {
      if (!main) return;
      e.preventDefault(); main.focus(); main.scrollIntoView();
    });

    const mount = document.getElementById("site-ust");
    (mount || document.body).insertBefore(header, mount ? null : document.body.firstChild);
    if (mount) mount.replaceWith(header);

    const btn = header.querySelector(".menu-ac");
    const nav = header.querySelector("#anaNav");
    const dar = window.matchMedia("(max-width: 900px)");
    const mobil = () => dar.matches;
    const menuAyarla = (acik) => { nav.classList.toggle("acik", acik); btn.setAttribute("aria-expanded", acik); };
    btn.addEventListener("click", () => menuAyarla(!nav.classList.contains("acik")));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("acik")) { menuAyarla(false); btn.focus(); }
    });
    // Mobilde "Ürünler" başlığı alt menüyü açıp kapatır (gezinme değil); masaüstünde normal bir bağlantıdır,
    // o yüzden açık/kapalı durumu yalnız mobilde bildirilir.
    const grup = header.querySelector(".nav-grup"), grupBas = grup.querySelector(":scope > a");
    const altMenuAyarla = (acik) => {
      grup.classList.toggle("acik", acik);
      if (mobil()) grupBas.setAttribute("aria-expanded", acik); else grupBas.removeAttribute("aria-expanded");
    };
    altMenuAyarla(false);
    if (dar.addEventListener) dar.addEventListener("change", () => altMenuAyarla(false));
    grupBas.addEventListener("click", (e) => {
      if (mobil()) { e.preventDefault(); altMenuAyarla(!grup.classList.contains("acik")); }
    });
    nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
      if (a === grupBas && mobil()) return;
      menuAyarla(false);
    }));
    guncelleFavRozet();
  }

  function buildFooter() {
    const s = CFG.sosyal || {};
    const sosLinks = Object.entries({ Instagram: s.instagram, Facebook: s.facebook, YouTube: s.youtube, TikTok: s.tiktok })
      .filter(([, v]) => v).map(([k, v]) => `<li><a href="${esc(v)}" target="_blank" rel="noopener">${k}</a></li>`).join("");
    const katLinks = (A.kategoriler || []).map(k => `<li><a href="katalog.html?kat=${k.key}">${esc(k.ad)}</a></li>`).join("");
    const footer = el(`
<footer class="alt">
  <div class="kap alt-ic">
    <div>
      <div class="logo">${dagIkon}${esc(CFG.marka)}</div>
      <p class="alt-slogan">${esc(CFG.slogan)}</p>
      <p class="alt-yil">${CFG.kurulusYili ? esc(CFG.kurulusYili) + "'den beri" : ""}</p>
    </div>
    <div><h2>Ürünler</h2><ul>${katLinks}</ul></div>
    <div><h2>Kurumsal</h2><ul>
      <li><a href="hakkimizda.html">Hakkımızda</a></li>
      <li><a href="iletisim.html">İletişim</a></li>
      <li><a href="favoriler.html">İlgilendiklerim</a></li>
    </ul></div>
    <div><h2>İletişim</h2><ul>
      <li><a href="tel:${esc(CFG.iletisim.telefonLink)}">${esc(CFG.iletisim.telefon)}</a></li>
      <li><a href="${A.wa('Merhaba, bilgi almak istiyorum.')}" target="_blank" rel="noopener">WhatsApp</a></li>
      ${CFG.iletisim.eposta ? `<li><a href="mailto:${esc(CFG.iletisim.eposta)}">${esc(CFG.iletisim.eposta)}</a></li>` : ""}
      <li class="alt-adres">${esc(CFG.iletisim.adres)}</li>
      ${sosLinks}
    </ul></div>
  </div>
  <div class="kap alt-serit">
    <span>© ${new Date().getFullYear()} ${esc(CFG.marka)}. Tüm hakları saklıdır.</span>
    <span>Dijital mağaza — fiyat bilgisi için WhatsApp hattımıza yazın.</span>
  </div>
</footer>`);
    const mount = document.getElementById("site-alt");
    if (mount) mount.replaceWith(footer); else document.body.appendChild(footer);
  }

  function guncelleFavRozet() {
    const n = fav.count();
    document.querySelectorAll("[data-fav-say]").forEach(b => { b.textContent = n; b.hidden = n === 0; });
  }
  window.addEventListener("fav-degisti", guncelleFavRozet);

  /* --- Scroll animasyonu (güvenli: JS/gözlemci yoksa içerik yine görünür) --- */
  function hepsiniGoster() {
    document.querySelectorAll(".anim-yuksel:not(.gorunur)").forEach(n => n.classList.add("gorunur"));
  }
  function animasyonBaslat() {
    const hedefler = document.querySelectorAll(".anim-yuksel:not(.gorunur)");
    if (!hedefler.length) return;
    if (!("IntersectionObserver" in window)) { hepsiniGoster(); return; }
    const io = new IntersectionObserver((girisler) => {
      girisler.forEach(g => { if (g.isIntersecting) { g.target.classList.add("gorunur"); io.unobserve(g.target); } });
    }, { threshold: .1, rootMargin: "0px 0px -5% 0px" });
    hedefler.forEach(n => io.observe(n));
  }
  A.animasyonTara = animasyonBaslat;
  // Öğeler ekrana girdikçe belirir. Önceden bütün öğeleri sayfa yüklenince açan bir zamanlayıcı
  // vardı; aşağıdaki bölümler kaydırmadan açıldığı için animasyon hiç görünmüyordu.
  window.addEventListener("beforeprint", hepsiniGoster);

  /* --- Duyuru şeridi: kaymayan tek satır ------------------------ */
  // Önceden kayan yazıydı; telefonda durdurulamıyor ve zor okunuyordu (WCAG 2.2.2).
  function buildDuyuru() {
    const box = document.getElementById("duyuru");
    if (!box) return;
    const metin = A.duyuruMetni();
    if (!metin) { box.hidden = true; return; }
    box.innerHTML = `<p class="kap">${esc(metin)}</p>`;
    box.hidden = false;
  }

  /* --- başlat -------------------------------------------------- */
  function init() {
    // keşifle ilgili hazır bölümler (HTML'de data-kesif); sayfa üretme betiği de aynısını yazar
    document.querySelectorAll("[data-kesif]").forEach(e => { e.hidden = !A.kesifVar(); });
    buildDuyuru();
    buildHeader();
    buildFooter();
    animasyonBaslat();
    if (A.chatbotBaslat) A.chatbotBaslat();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
