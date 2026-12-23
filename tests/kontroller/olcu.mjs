// Ölçü yardımcısı: her satır bir ürün. Alanlar sırayla doldurulur, her doldurmadan sonra
// görünen cevap beklenen metinle karşılaştırılır.
const B = "http://localhost:8090/urun.html?id=";
const t = (name, id, adimlar, { gizli = false } = {}) => ({
  name, url: B + id,
  expr: `
    const ADIMLAR = ${JSON.stringify(adimlar)};
    const sonuc = [];
    for (const [alanlar, beklenen] of ADIMLAR) {
      for (const [sec, deger] of Object.entries(alanlar)) { const el = document.querySelector(sec); el.value = deger; el.dispatchEvent(new Event("input", { bubbles: true })); }
      const cevap = document.querySelector("#oCikti").textContent.trim();
      sonuc.push({ alanlar, beklenen, cevap, gecti: cevap.includes(beklenen) });
    }
    const gizli = document.querySelector("#olcuArac").hidden;
    return { ok: gizli === ${gizli} && sonuc.every(s => s.gecti), gizli, kalan: sonuc.filter(s => !s.gecti) };`
});

export default [
  t("halı 100x100 / 400x300 / 300x400 / 200x290", "hali--kislik--desenli-kislik", [
    [{ "#oEn": 100, "#oBoy": 100 }, "standart halı boylarından küçük"],
    [{ "#oEn": 400, "#oBoy": 300 }, "240×340 cm"],
    [{ "#oEn": 300, "#oBoy": 400 }, "240×340 cm"],
    [{ "#oEn": 200, "#oBoy": 290 }, "160×230 cm"]
  ]),
  t("perde 200x250 ondalık virgül", "perde--fon--kadife-fon", [
    [{ "#oEn": 200, "#oBoy": 250 }, "5,0 m kumaş"],
    [{ "#oKat": "3" }, "6,0 m kumaş"]
  ]),
  t("bardak 20 / 4 kişi", "zuccaciye--bardak--ince-belli-cay-bardagi", [
    [{ "#oKisi": 20 }, "4 adet 6'lı takım (24 kişilik)"],
    [{ "#oKisi": 4 }, "1 adet 6'lı takım yeterli"]
  ]),
  t("çaydanlık: araç gizli", "zuccaciye--caydanlik--celik-caydanlik", [], { gizli: true }),
  t("havlu seçim + adet", "ev-tekstil--havlu--pamuk-banyo-havlusu", [[{ "#oAdet": 3 }, "3 adet, Yüz havlusu 50×90 cm"]]),
  t("yorgan tek kişilik", "ev-tekstil--yorgan--dort-mevsim-yorgan", [[{ "#oYatak": "tek" }, "tek kişilik (155×215 cm)"]]),
  t("koltuk örtüsü seçim", "ev-tekstil--koltuk-ortusu--kaydirmaz-koltuk-sali", [[{ "#oSecim": "Köşe takımı" }, "1 adet, Köşe takımı"]])
];
