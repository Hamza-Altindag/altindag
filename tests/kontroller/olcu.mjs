// Ölçü yardımcısı: her satır bir ürün. Alanlar sırayla doldurulur; her doldurmadan sonra görünen cevap
// (ve istenirse WhatsApp mesajı) beklenen metinle karşılaştırılır.
const B = "http://localhost:8090/urun.html?id=";
const t = (name, id, adimlar, { gizli = false, olmayan = [] } = {}) => ({
  name, url: B + id,
  expr: `
    const ADIMLAR = ${JSON.stringify(adimlar)};
    const sonuc = [];
    for (const [alanlar, cevap, mesaj = ""] of ADIMLAR) {
      for (const [sec, deger] of Object.entries(alanlar)) { const el = document.querySelector(sec); el.value = deger; el.dispatchEvent(new Event("input", { bubbles: true })); }
      const c = document.querySelector("#oCikti").textContent.trim(), m = decodeURIComponent(document.querySelector("#oWa").href);
      sonuc.push({ alanlar, cevap: c, mesaj: m, gecti: c.includes(cevap) && m.includes(mesaj) });
    }
    const gizli = document.querySelector("#olcuArac").hidden;
    const fazla = ${JSON.stringify(olmayan)}.filter(s => document.querySelector(s));
    return { ok: gizli === ${gizli} && !fazla.length && sonuc.every(s => s.gecti), gizli, fazla, kalan: sonuc.filter(s => !s.gecti) };`
});
const HAZIR = "hali--hazir-6m2--6-m-modern-set";

export default [
  t("halı 100x100 / 400x300 / 300x400 / 200x290", "hali--kislik--desenli-kislik", [
    [{ "#oEn": 100, "#oBoy": 100 }, "standart halı boylarından küçük", "özel ölçüde"],
    [{ "#oEn": 400, "#oBoy": 300 }, "240×340 cm"],
    [{ "#oEn": 300, "#oBoy": 400 }, "240×340 cm", "240x340 cm ölçüde"],
    [{ "#oEn": 200, "#oBoy": 290 }, "160×230 cm"]
  ]),
  t("hazır halı: yalnız satılan iki boy", HAZIR, [
    [{ "#oEn": 300, "#oBoy": 400 }, "200×290 cm", "200x290 cm ölçüde"],
    [{ "#oEn": 210, "#oBoy": 280 }, "160×230 cm"],
    [{ "#oEn": 130, "#oBoy": 200 }, "bu alana büyük gelir", "hangi halıyı önerirsiniz"]
  ]),
  { name: "hazır halı: hiçbir ölçüde başka boy önerilmez", url: B + HAZIR,
    expr: `const en = document.querySelector("#oEn"), boy = document.querySelector("#oBoy"), cikan = new Set();
      for (let e = 50; e <= 800; e += 30) for (let b = 50; b <= 800; b += 30) {
        en.value = e; boy.value = b; boy.dispatchEvent(new Event("input", { bubbles: true }));
        const m = document.querySelector("#oCikti b"); if (m) cikan.add(m.textContent);
      }
      return { ok: [...cikan].sort().join() === "160×230 cm,200×290 cm", cikan: [...cikan] };` },
  t("perde 200x250 ondalık virgül", "perde--fon--kadife-fon", [
    [{ "#oEn": 200, "#oBoy": 250 }, "5,0 m kumaş", "200x250 cm ölçü ve 2,5 kat pile"],
    [{ "#oKat": "3" }, "6,0 m kumaş", "3 kat pile"]
  ]),
  ...[["zebra", "perde--zebra--klasik-zebra"], ["stor", "perde--stor--duz-stor"], ["cam balkon", "perde--cambalkon--plise-cam-balkon"]].map(([ad, id]) =>
    t(`${ad}: pile yok, alan m²`, id, [
      [{}, "Ölçüleri girin"],
      [{ "#oEn": 200, "#oBoy": 250 }, "5,0 m² (200×250 cm)", "200x250 cm ölçüyle"]
    ], { olmayan: ["#oKat"] })),
  t("rustik: yalnız pencere eni", "perde--rustik--metal-rustik-takim", [
    [{}, "Pencere enini girin"],
    [{ "#oEn": 200 }, "200 cm pencere eni", "pencere enim 200 cm"]
  ], { olmayan: ["#oKat", "#oBoy"] }),
  t("aralık dışı ölçüde hesap yok, uyarı var", "perde--fon--kadife-fon", [
    [{ "#oEn": 1, "#oBoy": 250 }, "Ölçüyü kontrol edin", "için bilgi almak istiyorum"],
    [{ "#oEn": 999999 }, "Ölçüyü kontrol edin"],
    [{ "#oEn": -200 }, "Ölçüyü kontrol edin"],
    [{ "#oEn": "" }, "Ölçüleri girin"]
  ]),
  t("bardak 20 / 4 kişi", "zuccaciye--bardak--ince-belli-cay-bardagi", [
    [{ "#oKisi": 20 }, "4 adet 6'lı takım (24 kişilik)", "4 adet 6'lı takım"],
    [{ "#oKisi": 4 }, "1 adet 6'lı takım yeterli"]
  ]),
  t("çaydanlık: araç gizli", "zuccaciye--caydanlik--celik-caydanlik", [], { gizli: true }),
  t("havlu seçim + adet", "ev-tekstil--havlu--pamuk-banyo-havlusu", [[{ "#oAdet": 3 }, "3 adet, Yüz havlusu 50×90 cm", "3 adet, Yüz havlusu"]]),
  t("yorgan tek kişilik", "ev-tekstil--yorgan--dort-mevsim-yorgan", [
    [{ "#oYatak": "tek" }, "tek kişilik, 155×215 cm", "tek kişilik, 155×215 cm"],
    [{ "#oYatak": "diger" }, "mağazada birlikte", "ölçü konusunda bilgi"]
  ]),
  t("tek kişilik ürüne çift kişilik önerilmez: çocuk nevresimi", "ev-tekstil--nevresim-takimi--cocuk-nevresim-takimi", [[{}, "tek kişilik, 160×220 cm", "tek kişilik"]], { olmayan: ["#oYatak"] }),
  t("tek kişilik ürüne çift kişilik önerilmez: TV battaniyesi", "ev-tekstil--battaniye--kadife-tv-battaniyesi", [[{ "#oAdet": 2 }, "2 adet, tek kişilik, 150×200 cm", "tek kişilik"]], { olmayan: ["#oYatak"] }),
  t("çift kişilik yorganda seçim sabit", "ev-tekstil--yorgan--cift-kisilik-yorgan", [[{}, "çift kişilik, 195×215 cm"]], { olmayan: ["#oYatak"] }),
  t("yastık kılıfı: yatak ölçüsü yok, yalnız adet", "ev-tekstil--nevresim--yastik-kilifi-seti", [[{ "#oAdet": 2 }, "2 adet için fiyatı", "2 adet için"]], { olmayan: ["#oYatak"] }),
  { name: "adında tek ya da çift kişilik geçen modellerde seçim sabit", url: B + HAZIR,
    expr: `const beklenen = (u) => /çift kişilik/i.test(u.ad + " " + u.uslup) ? "cift" : /tek kişilik/i.test(u.ad + " " + u.uslup) ? "tek" : null;
      const yanlis = ALTINDAG.urunler.filter(u => u.olcuTipi === "yatak" && u.kisi !== beklenen(u)).map(u => u.ad);
      return { ok: !yanlis.length && ALTINDAG.urunler.filter(u => u.kisi).length === 5, yanlis };` },
  t("koltuk örtüsü seçim", "ev-tekstil--koltuk-ortusu--kaydirmaz-koltuk-sali", [[{ "#oSecim": "Köşe takımı" }, "1 adet, Köşe takımı", "Köşe takımı"]]),
  // her araç türünden bir ürün: renk seçilince ölçü mesajı da o rengi söyler
  ...[["perde", "perde--fon--kadife-fon", { "#oEn": 200, "#oBoy": 250 }], ["düz perde", "perde--stor--duz-stor", { "#oEn": 200, "#oBoy": 250 }], ["rustik", "perde--rustik--metal-rustik-takim", { "#oEn": 200 }],
    ["halı", "hali--kislik--desenli-kislik", { "#oEn": 300, "#oBoy": 400 }], ["küçük alanda halı", "hali--kislik--desenli-kislik", { "#oEn": 100, "#oBoy": 100 }],
    ["hazır halı", HAZIR, { "#oEn": 300, "#oBoy": 400 }], ["hazır halı küçük alan", HAZIR, { "#oEn": 130, "#oBoy": 200 }], ["takım", "zuccaciye--bardak--ince-belli-cay-bardagi", { "#oKisi": 6 }],
    ["yatak", "ev-tekstil--yorgan--dort-mevsim-yorgan", {}], ["yastık kılıfı", "ev-tekstil--nevresim--yastik-kilifi-seti", {}], ["seçim", "ev-tekstil--havlu--pamuk-banyo-havlusu", {}], ["boş alanlar", "perde--fon--kadife-fon", {}]
  ].map(([ad, id, alanlar]) => ({ name: `ölçü mesajında seçilen renk: ${ad}`, url: B + id,
    expr: `for (const [s, v] of Object.entries(${JSON.stringify(alanlar)})) { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }
      const renkler = ALTINDAG.urunBul("${id}").renkler.map(r => r.ad), oku = () => decodeURIComponent(document.querySelector("#oWa").href);
      const ilk = oku(); document.querySelector('[data-ri="3"]').click(); const son = oku();
      return { ok: ilk.includes("(" + renkler[0] + ")") && son.includes("(" + renkler[3] + ")") && !son.includes(renkler[0]), ilk, son };` }))
];
