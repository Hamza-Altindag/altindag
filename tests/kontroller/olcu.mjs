const B = "http://localhost:8090/urun.html?id=";
const doldur = `
  const sonuc = [];
  for (const f of FILL) {
    for (const [sel, val] of Object.entries(f)) { const el = document.querySelector(sel); el.value = val; el.dispatchEvent(new Event("input", { bubbles: true })); }
    sonuc.push(document.querySelector("#oCikti").textContent.trim());
  }
  return { gizli: document.querySelector("#olcuArac").hidden, sonuc };`;
const t = (name, id, fill) => ({ name, url: B + id, expr: `const FILL = ${JSON.stringify(fill)};` + doldur });
export default [
  t("halı 100x100 / 400x300 / 300x400 / 200x290", "hali--kislik--desenli-kislik", [{ "#oEn": 100, "#oBoy": 100 }, { "#oEn": 400, "#oBoy": 300 }, { "#oEn": 300, "#oBoy": 400 }, { "#oEn": 200, "#oBoy": 290 }]),
  t("perde 200x250 ondalık virgül", "perde--fon--kadife-fon", [{ "#oEn": 200, "#oBoy": 250 }]),
  t("bardak 20 / 4 kişi", "zuccaciye--bardak--ince-belli-cay-bardagi", [{ "#oKisi": 20 }, { "#oKisi": 4 }]),
  t("çaydanlık: araç gizli", "zuccaciye--caydanlik--celik-caydanlik", []),
  t("havlu seçim + adet", "ev-tekstil--havlu--pamuk-banyo-havlusu", [{ "#oAdet": 3 }]),
  t("yorgan tek kişilik", "ev-tekstil--yorgan--dort-mevsim-yorgan", [{ "#oYatak": "tek" }]),
  t("koltuk örtüsü seçim", "ev-tekstil--koltuk-ortusu--kaydirmaz-koltuk-sali", [{ "#oSecim": "Köşe takımı" }]),
];
