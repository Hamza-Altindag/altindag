const L = "http://localhost:8090/";
const bekle = `const bekle = (ms) => new Promise(r => setTimeout(r, ms));`;
export default [
  { name: "keşif formu: boş ilçe gönderilmez, dolu form doğru mesajı açar", url: L + "iletisim.html#kesif",
    expr: bekle + `
      const f = document.getElementById("kesifForm"); let acilan = null;
      window.open = (u) => { acilan = u; return null; };
      f.requestSubmit(); await bekle(100);
      const bosEngel = acilan === null;
      const yarin = new Date(); yarin.setDate(yarin.getDate() + 1);
      const p = (n) => String(n).padStart(2, "0");
      const yarinIso = yarin.getFullYear() + "-" + p(yarin.getMonth() + 1) + "-" + p(yarin.getDate());
      const minOk = f.elements.gun.min === yarinIso;
      // tarih teste göre hesaplanır; sabit yazılınca o gün geçince test kendiliğinden kırılıyordu
      const gunYazi = p(yarin.getDate()) + "." + p(yarin.getMonth() + 1) + "." + yarin.getFullYear() + " " + ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"][yarin.getDay()];
      f.elements.ilce.value = "Merkez, Cumhuriyet Mah."; f.elements.urun.value = "Halı";
      f.elements.gun.value = yarinIso; f.elements.saat.selectedIndex = 2; f.elements.not.value = "Salon 3×4 m";
      f.requestSubmit(); await bekle(100);
      const m = acilan ? decodeURIComponent(acilan.split("?text=")[1]) : "";
      const beklenen = ["web sitenizden ücretsiz keşif", "İlçe / mahalle: Merkez, Cumhuriyet Mah.", "Ürün: Halı", "Uygun gün: " + gunYazi, "Saat: Öğle (12:00 – 15:00)", "Not: Salon 3×4 m"];
      const eksik = beklenen.filter(x => !m.includes(x));
      return { ok: bosEngel && minOk && acilan && acilan.startsWith("https://wa.me/") && !eksik.length && !document.getElementById("kesifSonuc").hidden, bosEngel, min: f.elements.gun.min, eksik, m };` },
  { name: "perde sayfasında keşif bağlantısı var", url: L + "urun.html?id=perde--fon--kadife-fon",
    expr: `return { ok: !!document.querySelector(".kesif-link") };` },
  { name: "züccaciyede keşif bağlantısı yok", url: L + "urun.html?id=zuccaciye--caydanlik--bakir-gorunumlu-caydanlik",
    expr: `return { ok: !document.querySelector(".kesif-link") };` },
  { name: "390 px iletişim: taşma yok", url: L + "iletisim.html", width: 390,
    expr: `return { ok: document.documentElement.scrollWidth <= 390, sw: document.documentElement.scrollWidth };` },
  { name: "sayfalarda 'chatbot' kelimesi yok", url: L + "iletisim.html",
    expr: `return { ok: !/chatbot/i.test(document.body.innerText) };` }
];
