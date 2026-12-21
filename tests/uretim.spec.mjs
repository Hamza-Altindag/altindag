// Sayfa üretme betiği: tarayıcı gerektirmez, dosyaları ve betiğin çıktısını doğrudan okur.
import { test, expect } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { uret, farklar } from "../araclar/sayfalari-uret.mjs";

const KOK = fileURLToPath(new URL("..", import.meta.url));
const etiket = (html, ozellik) => (html.match(new RegExp(`<meta (?:name|property)="${ozellik}" content="([^"]*)"`)) || [])[1];
const json = (html) => JSON.parse(html.match(/<script type="application\/ld\+json">\n([\s\S]*?)\n<\/script>/)[1]);

test("güncellik: depodaki üretilmiş dosyalar betiğin çıktısıyla aynı", () => {
  const { degisen, fazla } = farklar(KOK, uret());
  expect({ degisen, fazla }, `"npm run sayfalar" çalıştırıp sonucu commit'leyin`).toEqual({ degisen: [], fazla: [] });
});

test("güncellik: bilgi değişip betik çalıştırılmazsa fark yakalanır", () => {
  const { degisen } = farklar(KOK, uret({ ayar: { marka: "Başka Mağaza" } }));
  expect(degisen).toContain("index.html");
  expect(degisen.filter(y => y.startsWith("urun/")).length).toBeGreaterThan(100);
});

test("her ürünün kendi sayfası var; başlık, açıklama ve ürün kimliği dolu", () => {
  const cikti = uret();
  const sayfalar = Object.keys(cikti).filter(y => y.startsWith("urun/"));
  expect(sayfalar.length).toBe(111);
  for (const yol of sayfalar) {
    const html = cikti[yol];
    expect(existsSync(join(KOK, yol)), yol).toBe(true);
    expect(html, yol).toMatch(/<title>[^<]+ · [^<]+ — /);
    expect(etiket(html, "description")?.length, yol).toBeGreaterThan(40);
    expect(etiket(html, "description").length, yol).toBeLessThanOrEqual(160);
    expect(html, yol).toMatch(/<body data-sayfa="urun" data-urun="[a-z0-9-]+">/);
    expect(html, yol).toContain('<base href="../">');
  }
});

test("site adresi boşken tam adres isteyen etiketler ve site haritası üretilmez", () => {
  const cikti = uret({ ayar: { siteAdresi: "" } });
  const hepsi = Object.values(cikti).join("\n");
  expect(hepsi).not.toMatch(/og:image"|rel="canonical"|og:url"/);
  expect(cikti["sitemap.xml"]).toBeUndefined();
  expect(cikti["robots.txt"]).not.toMatch(/^Sitemap:/m);
});

test("site adresi girilince önizleme görseli, canonical ve site haritası gelir; görseller gerçekten var", () => {
  const ADRES = "https://ornek.com.tr/";
  const cikti = uret({ ayar: { siteAdresi: ADRES } });
  const urunler = Object.entries(cikti).filter(([y]) => y.startsWith("urun/"));
  for (const [yol, html] of urunler) {
    expect(html, yol).toContain(`<link rel="canonical" href="${ADRES}${yol}">`);
    const gorsel = etiket(html, "og:image");
    expect(gorsel?.startsWith(ADRES), yol).toBe(true);
    expect(existsSync(join(KOK, gorsel.slice(ADRES.length))), gorsel).toBe(true);
  }
  // gizli sayfalar dizine girmez, önizleme etiketi taşımaz
  expect(cikti["favoriler.html"]).toContain('<meta name="robots" content="noindex">');
  expect(cikti["favoriler.html"]).not.toContain("canonical");
  const harita = cikti["sitemap.xml"];
  expect(harita).toContain(`<loc>${ADRES}urun/kadife-fon.html</loc>`);
  expect(harita).not.toContain("favoriler.html");
  expect(cikti["robots.txt"]).toContain(`Sitemap: ${ADRES}sitemap.xml`);
});

test("duyuru şeridi her sayfada HTML'e hazır yazılı (JavaScript sonradan doldurunca sayfa kayıyordu)", () => {
  const cikti = uret();
  const sayfalar = Object.entries(cikti).filter(([y]) => y.endsWith(".html"));
  expect(sayfalar.length).toBe(119);
  for (const [yol, html] of sayfalar) expect(html, yol).toMatch(/<aside class="duyuru" id="duyuru" aria-label="Duyuru"><p class="kap">[^<]+<\/p><\/aside>/);
  // kapatılınca şerit gizli gelir
  const kapali = uret({ ayar: { duyuruSeridi: { aktif: false, metin: "x" } } });
  expect(kapali["index.html"]).toContain('<aside class="duyuru" id="duyuru" aria-label="Duyuru" hidden></aside>');
});

test("yanlış biçimli site adresi açık bir hatayla durdurulur", () => {
  expect(() => uret({ ayar: { siteAdresi: "ornek.com" } })).toThrow(/siteAdresi/);
});

test("mağaza bilgisi (schema.org) config.js ile aynı", async () => {
  const cikti = uret();
  const veri = json(cikti["index.html"]);
  // config.js'i sitede olduğu gibi oku
  const window = {};
  new Function("window", readFileSync(join(KOK, "assets/js/config.js"), "utf8"))(window);
  const C = window.ALTINDAG_CONFIG;
  expect(veri["@type"]).toBe("HomeGoodsStore");
  expect(veri.name).toBe(C.marka);
  expect(veri.telephone).toBe(C.iletisim.telefonLink);
  expect(veri.address.streetAddress).toBe(C.iletisim.adres);
  expect(veri.openingHours.length).toBe(C.iletisim.calismaSaatleri.length);
  expect(veri.openingHours).toEqual(expect.arrayContaining([expect.stringMatching(/^(Mo|Tu|We|Th|Fr|Sa|Su)(-\w\w)? \d\d:\d\d-\d\d:\d\d$/)]));
});
