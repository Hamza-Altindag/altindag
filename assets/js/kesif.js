/* ============================================================================
   ALTINDAĞ — ÜCRETSİZ KEŞİF FORMU (iletisim.html#kesif)
   ----------------------------------------------------------------------------
   Sunucu yok: "WhatsApp'ta gönder" formdaki bilgileri hazır bir WhatsApp
   mesajına çevirir. Veri sitede saklanmaz; müşteri mesajı göndermeden önce
   WhatsApp'ta görür ve düzenleyebilir. Ayarlar: config.js → kesif
   ========================================================================== */
(function () {
  "use strict";
  const A = window.ALTINDAG;
  const K = window.ALTINDAG_CONFIG.kesif || {};
  const esc = A.esc;

  // "2026-12-24" → "24.12.2026 Perşembe" (saat dilimi kaymasın diye yerel tarih)
  function tarihYaz(v) {
    const [y, m, d] = v.split("-").map(Number);
    const t = new Date(y, m - 1, d);
    return t.toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric" }) +
      " " + t.toLocaleDateString("tr-TR", { weekday: "long" });
  }
  // input[type=date] için yyyy-mm-dd, yerel saate göre
  function isoGun(t) {
    const p = (n) => String(n).padStart(2, "0");
    return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}`;
  }

  A.kesifMesaji = function (f) {
    const satir = [
      K.mesajBasi,
      `• İlçe / mahalle: ${f.ilce}`,
      `• Ürün: ${f.urun}`,
      `• Uygun gün: ${tarihYaz(f.gun)}`,
      `• Saat: ${f.saat}`
    ];
    if (f.not) satir.push(`• Not: ${f.not}`);
    return satir.join("\n");
  };

  function kur() {
    const bolum = document.getElementById("kesif");
    if (!bolum) return;
    if (!A.kesifVar()) { bolum.hidden = true; return; }

    const form = document.getElementById("kesifForm");
    const secenek = (arr) => arr.map(x => `<option>${esc(x)}</option>`).join("");
    form.elements.urun.innerHTML = secenek(K.urunler || []);
    form.elements.saat.innerHTML = `<option value="">Seçin</option>` + secenek(K.saatler || []);
    const yarin = new Date(); yarin.setDate(yarin.getDate() + 1);
    form.elements.gun.min = isoGun(yarin);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const v = (ad) => form.elements[ad].value.trim();
      const url = A.wa(A.kesifMesaji({ ilce: v("ilce"), urun: v("urun"), gun: v("gun"), saat: v("saat"), not: v("not") }));
      window.open(url, "_blank", "noopener");
      document.getElementById("kesifSonuc").hidden = false;
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", kur);
  else kur();
})();
