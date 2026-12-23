const sorular = [
  ["telefon numaranız", "İletişim"],
  ["set halinde bardak", "Züccaciye"],
  ["zebra perde fiyatı", "net fiyatı"],
  ["ne zaman açıksınız", "Çalışma saatleri"],
  ["perdeler", "Perde"],
  ["hali olculeri", "Halı ölçüsü"],
  ["tül perde nasıl ölçülür", "Perde ölçüsü"],
  // keşif ve hizmetler: "ücretsiz" kelimesi fiyat sorusu sayılmaz
  ["ücretsiz keşif istiyorum", "Ücretsiz keşif"],
  ["evime ölçüye gelir misiniz", "Ücretsiz keşif"],
  ["kargo var mı", "Kargo ve teslimat"],
  ["ücretsiz kargo", "Kargo ve teslimat"],
  ["montaj yapıyor musunuz", "Montaj"],
  ["taksit var mı", "Ödeme ve taksit"],
  ["iade edebilir miyim", "İade ve değişim"],
  // büyük harf ve Türkçe karaktersiz yazım
  ["FIYAT", "net fiyatı"],
  ["HALI", "Halı"],
  ["ucret ne kadar", "net fiyatı"],
  ["caydanlik", "Züccaciye"]
];
// sorular altışarlı gruplara bölünür; gruplar aynı anda çalışır
const gruplar = [];
for (let i = 0; i < sorular.length; i += 6) gruplar.push(sorular.slice(i, i + 6));
export default [...gruplar.map((S, i) => ({
  name: `sohbet rehberi eşleştirme ${i + 1}: ${S.map(s => s[0]).join(", ")}`,
  url: "http://localhost:8090/index.html",
  expr: `
    const S = ${JSON.stringify(S)};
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
})), {
  name: "bilinmeyen konuda cevap uydurulmaz, konusu yazılı WhatsApp mesajı açılır",
  url: "http://localhost:8090/index.html",
  expr: `
    const bekle = (ms) => new Promise(r => setTimeout(r, ms));
    document.querySelector(".cb-ac").click(); await bekle(900);
    document.querySelector("#cbInput").value = "taksit var mı";
    document.querySelector("#cbForm").requestSubmit(); await bekle(1100);
    let url = null; window.open = (u) => { url = u; return null; };
    [...document.querySelectorAll(".cb-secenekler button")].find(b => b.textContent === "WhatsApp'tan sor").click();
    const m = decodeURIComponent(url || "");
    return { ok: m.includes("ödeme ve taksit seçenekleri hakkında") && (m.match(/web siteniz/g) || []).length === 1, m };`
}];
