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
// Soru → konu. Burada pencere açılmaz, eşleştirme doğrudan sorulur; yeni bir kural eklenince eskiler bozulmasın.
// null: anlaşılmadı, pencere seçenekleri ve WhatsApp'ı gösterir. Uydurma bir konuya gitmekten iyidir.
const KONULAR = {
  kesif: ["ücretsiz keşif istiyorum", "keşif ücretli mi", "evime ölçüye gelir misiniz", "eve gelip ölçü alıyor musunuz", "evimize ne zaman gelirsiniz", "ölçü almaya geliyor musunuz",
    "perde için ölçü alır mısınız", "yerinde ölçü yapıyor musunuz", "ücretsiz ölçü alıyor musunuz", "ölçü alma ücretli mi"],
  kargo: ["kargo eve geliyor mu", "kargo ücretsiz mi", "eve teslim ediyor musunuz", "siparişim eve gelir mi", "kaç günde gelir", "Ankara'ya gönderir misiniz", "başka şehre yolluyor musunuz"],
  montaj: ["montaj için eve geliyor musunuz", "montaj ücreti ne kadar", "perdeyi takıyor musunuz", "perdeyi siz mi takıyorsunuz", "kurulum yapıyor musunuz"],
  taksit: ["taksit yapıyor musunuz", "kredi kartı geçiyor mu", "kart geçerli mi", "kapıda ödeme var mı"],
  iade: ["iade süresi", "değişim var mı", "beğenmezsem değiştirebilir miyim", "ürünü geri verebilir miyim", "geri alıyor musunuz"],
  fiyat: ["fiyat", "FIYAT", "FİYAT", "bu perde ne kadar", "ne kadara olur", "200x250 ölçü kaça gelir", "bu halı kaç lira", "ücretsiz mi"],
  iletisim: ["telefon numaranız", "dükkan nerede", "kaçta açıyorsunuz", "pazar açık mısınız", "konum gönderir misiniz", "çalışma saatleriniz"],
  olcu_perde: ["perde ölçüsü nasıl alınır", "tül perde nasıl ölçülür", "salonum için kaç metre tül lazım"],
  olcu_hali: ["halı ölçüsü"],
  olcu_tekstil: ["nevresim ölçüleri", "battaniye ebatları"],
  olcu: ["ölçü nasıl alınır", "ne kadar kumaş gerekir", "bu ölçü odama büyük gelir mi"],
  perde: ["PERDE", "perdelerimi değiştirmek istiyorum", "açık mavi perde var mı", "tavandan tavana perde", "merhaba perde bakıyorum"],
  hali: ["HALI", "hali", "halılarınız", "halilariniz var mi", "halımı değiştireceğim", "halının eni ne kadar olmalı", "kilim"],
  tekstil: ["banyo havlusu", "saten çarşaf", "yastık kılıfı", "yolluk var mı", "mutfak yolluğu", "gelin bohçası için havlu"],
  zuccaciye: ["6 kişilik çay bardağı", "bıçak seti", "şef bıçağı", "ÇAYDANLIK", "tencere"],
  hakkinda: ["mağazanız hakkında"],
  ana: ["merhaba", "günaydın", "iyi akşamlar"],
  null: ["bu halinde bırakın", "fotoğraf gönderir misiniz", "masa örtüsü", "asdfgh", "???"]
};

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
  name: `hızlı yardım: ${Object.values(KONULAR).flat().length} soru doğru konuya gider`,
  url: "http://localhost:8090/index.html",
  expr: `
    const yanlis = Object.entries(${JSON.stringify(KONULAR)}).flatMap(([konu, l]) => l.map(s => ({ s, konu, cikan: String(ALTINDAG.yardimKonusu(s)) }))).filter(x => x.cikan !== x.konu);
    return { ok: !yanlis.length, yanlis };`
}, {
  name: "hızlı yardım: katalogdaki her türün adı kendi kategorisine gider",
  url: "http://localhost:8090/index.html",
  expr: `
    const KONU = { perde: "perde", hali: "hali", zuccaciye: "zuccaciye", "ev-tekstil": "tekstil" };
    const turler = ALTINDAG.kategoriler.flatMap(k => k.turler.map(t => ({ ad: t.ad, konu: KONU[k.key], cikan: ALTINDAG.yardimKonusu(t.ad) })));
    const yanlis = turler.filter(t => !t.konu || t.cikan !== t.konu);
    return { ok: turler.length === 26 && !yanlis.length, sayi: turler.length, yanlis };`
}, {
  name: "hızlı yardım: keşif kapalıyken evde ölçü sorusu mağazaya yönlenir",
  url: "http://localhost:8090/index.html",
  expr: `
    ALTINDAG_CONFIG.kesif.aktif = false;
    const cikan = ["ücretsiz keşif istiyorum", "evime ölçüye gelir misiniz", "ölçü alıyor musunuz"].map(s => ALTINDAG.yardimKonusu(s));
    return { ok: cikan.every(k => k === "evde_olcu"), cikan };`
}, ...[390, 1280].map(en => ({
  name: `iletişim sayfasında "Ücretsiz keşif iste" pencereyi kapatır, form görünür (${en} px)`,
  url: "http://localhost:8090/iletisim.html", width: en,
  expr: `
    const bekle = (ms) => new Promise(r => setTimeout(r, ms));
    document.querySelector(".cb-ac").click(); await bekle(900);
    document.querySelector("#cbInput").value = "ücretsiz keşif istiyorum";
    document.querySelector("#cbForm").requestSubmit(); await bekle(1100);
    [...document.querySelectorAll(".cb-secenekler button")].find(b => b.textContent === "Ücretsiz keşif iste").click(); await bekle(900);
    const f = document.querySelector("#kesifForm [name=ilce]").getBoundingClientRect();
    // alanın ortasındaki öğe gerçekten alanın kendisi mi, yoksa üstünü bir şey mi örtüyor
    const ustteki = document.elementFromPoint(f.x + f.width / 2, f.y + f.height / 2);
    return { ok: location.hash === "#kesif" && document.querySelector("#cbPencere").hidden && !!ustteki && ustteki.name === "ilce", hash: location.hash, ustteki: ustteki && ustteki.outerHTML.slice(0, 80) };`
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
