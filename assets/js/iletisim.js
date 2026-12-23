/* İletişim sayfası: telefon, adres, çalışma saatleri, sosyal medya ve harita (hepsi config.js'ten) */
(function () {
  "use strict";
  const C = window.ALTINDAG_CONFIG, A = window.ALTINDAG, esc = A.esc, i = C.iletisim;
  const el = (id) => document.getElementById(id);

  el("iletisimListe").innerHTML =
    `<dt>Telefon</dt><dd><a href="tel:${esc(i.telefonLink)}">${esc(i.telefon)}</a></dd>` +
    `<dt>WhatsApp</dt><dd><a href="${A.wa("Merhaba, bilgi almak istiyorum.")}" target="_blank" rel="noopener">Sohbet başlat</a></dd>` +
    (i.eposta ? `<dt>E-posta</dt><dd><a href="mailto:${esc(i.eposta)}">${esc(i.eposta)}</a></dd>` : "") +
    `<dt>Adres</dt><dd>${esc(i.adres)}</dd>`;

  el("waBtn").href = A.wa("Merhaba, Altındağ'a ulaşmak istiyorum.");
  el("telBtn").href = "tel:" + i.telefonLink;

  el("saatListe").innerHTML = (i.calismaSaatleri || []).map(s => `<dt>${esc(s.gun)}</dt><dd>${esc(s.saat)}</dd>`).join("");

  const sos = C.sosyal || {};
  el("sosyalSatir").innerHTML = [["Instagram", sos.instagram], ["Facebook", sos.facebook], ["YouTube", sos.youtube], ["TikTok", sos.tiktok]]
    .filter(([, adres]) => adres)
    .map(([ad, adres]) => `<a href="${esc(adres)}" target="_blank" rel="noopener">${ad}</a>`).join("");

  // Yalnız Google Haritalar adresi açılır (sayfa üretme betiğindeki güvenlik politikası)
  if (i.haritaEmbed) {
    el("harita").innerHTML = `<iframe src="${esc(i.haritaEmbed)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Konum"></iframe>`;
    el("harita").hidden = false;
  }
})();
