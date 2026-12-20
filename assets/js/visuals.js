/* ============================================================================
   ALTINDAĞ — ÜRÜN GÖRSELLERİ
   ----------------------------------------------------------------------------
   Her ürün türünün bir "sahne" (ürün / oda) fotoğrafı ve bir "doku" fotoğrafı
   vardır. Sahne olduğu gibi gösterilir; doku gri tona çevrilip seçilen renkle
   boyanır (renk önizleme). Modelde `foto: [...]` varsa mağazanın kendi
   fotoğrafı kullanılır, renk sırasına göre değişir.
   Fotoğraf kaynakları: assets/img/urunler/KAYNAKLAR.md
   ========================================================================== */
(function () {
  "use strict";
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const KLASOR = "assets/img/urunler/";

  // sahne: ürün/oda fotoğrafı · doku: renge boyanan fotoğraf (yoksa boyanmaz)
  const GORSEL = {
    tul: { sahne: "tul-sahne", doku: "tul-doku" },
    guneslik: { sahne: "guneslik-sahne", doku: "perde-doku-kalin" },
    fon: { sahne: "fon-sahne", doku: "perde-doku-kalin" },
    zebra: { sahne: "zebra", doku: "zebra" },
    stor: { sahne: "stor-sahne", doku: "perde-doku-keten" },
    cambalkon: { sahne: "cambalkon-sahne", doku: "cambalkon-doku" },
    rustik: { sahne: "rustik-sahne", doku: "perde-doku-keten" },
    "hali-yumusak": { sahne: "hali-yumusak", doku: "hali-yumusak" },
    "hali-duz": { sahne: "hali-duz-sahne", doku: "hali-duz-doku" },
    "hali-orta": { sahne: "hali-orta-sahne", doku: "hali-orta-doku" },
    yolluk: { sahne: "yolluk-sahne", doku: "hali-duz-doku" },
    caydanlik: { sahne: "caydanlik" },
    bardak: { sahne: "bardak" },
    fincan: { sahne: "fincan" },
    bicak: { sahne: "bicak" },
    tencere: { sahne: "tencere" },
    havlu: { sahne: "havlu", doku: "havlu-doku" },
    bornoz: { sahne: "bornoz", doku: "havlu-doku" },
    ortu: { sahne: "ortu-sahne", doku: "ortu-doku" },
    nevresim: { sahne: "nevresim-sahne", doku: "nevresim-doku" },
    battaniye: { sahne: "battaniye-sahne", doku: "battaniye-doku" },
    yorgan: { sahne: "yorgan", doku: "yorgan" }
  };
  // tüylü halı türlerinde desenli/klasik modeller desenli halı fotoğrafını kullanır
  const DESENLI = /desen|klasik|göbek|motif|kilim|antik/i;
  const tanim = (u) => (u.gorsel === "hali-yumusak" && DESENLI.test(`${u.ad} ${u.uslup || ""}`))
    ? GORSEL["hali-orta"] : (GORSEL[u.gorsel] || GORSEL.fon);

  const boyanir = (u) => !(u.foto && u.foto.length) && !!tanim(u).doku;
  // sahne ile doku farklıysa ürün sayfasında "örnek fotoğraf / renk önizleme" seçimi anlamlıdır
  const ikiGorunum = (u) => boyanir(u) && tanim(u).sahne !== tanim(u).doku;

  const dosya = (ad, buyuk) => KLASOR + ad + (buyuk ? "" : "-k") + ".jpg";

  /* opts: { scene: true → sahne, false → renk önizleme; buyuk; renkIndex; alt } */
  function urunGorsel(urun, hex, opts) {
    opts = opts || {};
    hex = hex || (urun.renkler && urun.renkler[0] && urun.renkler[0].hex) || "#cccccc";
    const alt = opts.alt != null ? opts.alt : `${urun.ad} – ${urun.turAd}`;
    const yukle = opts.buyuk ? "eager" : "lazy";

    if (urun.foto && urun.foto.length) {
      const i = Math.min(opts.renkIndex || 0, urun.foto.length - 1);
      return `<span class="av"><img src="${esc(urun.foto[i])}" alt="${esc(alt)}" loading="${yukle}"></span>`;
    }
    const t = tanim(urun);
    const renkli = t.doku && (opts.scene === false || t.sahne === t.doku);
    const ad = renkli ? t.doku : t.sahne;
    return `<span class="av${renkli ? " av-boya" : ""}"${renkli ? ` style="--renk:${esc(hex)}"` : ""}>` +
      `<img src="${dosya(ad, opts.buyuk)}" alt="${esc(alt)}" loading="${yukle}" decoding="async">` +
      `<span class="av-not">Temsili görsel</span></span>`;
  }

  function sahne(urun, hex, opts) {
    return urunGorsel(urun, hex, Object.assign({ scene: true }, opts));
  }

  window.ALTINDAG = window.ALTINDAG || {};
  window.ALTINDAG.visual = { urun: urunGorsel, sahne, boyanir, ikiGorunum };
})();
