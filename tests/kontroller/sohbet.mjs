const sorular = [
  ["telefon numaranız", "İletişim"],
  ["set halinde bardak", "Züccaciye"],
  ["zebra perde fiyatı", "net fiyatı"],
  ["ne zaman açıksınız", "Çalışma saatleri"],
  ["perdeler", "Perde"],
  ["hali olculeri", "Halı ölçüsü"],
  ["tül perde nasıl ölçülür", "Perde ölçüsü"]
];
export default [{
  name: "sohbet rehberi eşleştirme",
  url: "http://localhost:8090/index.html",
  expr: `
    const S = ${JSON.stringify(sorular)};
    const bekle = (ms) => new Promise(r => setTimeout(r, ms));
    for (let i = 0; i < 30 && !document.querySelector(".cb-ac"); i++) await bekle(200);
    document.querySelector(".cb-ac").click(); await bekle(900);
    const out = [];
    for (const [soru, beklenen] of S) {
      const once = document.querySelectorAll("#cbAkis .cb-mesaj.bot").length;
      document.querySelector("#cbInput").value = soru;
      document.querySelector("#cbForm").requestSubmit(); await bekle(1100);
      const yeni = [...document.querySelectorAll("#cbAkis .cb-mesaj.bot")].slice(once).map(m => m.textContent).join(" | ");
      out.push({ soru, gecti: yeni.includes(beklenen), yanit: yeni.slice(0, 70) });
    }
    return { ok: out.every(x => x.gecti), out };`
}];
