// Davranış kontrolleri: tests/kontroller/*.mjs dosyalarındaki her madde ayrı bir test olur.
//
// Bir madde: { name, url, expr, width?, height?, koyu?, wait? }
//   expr sayfada async bir fonksiyonun gövdesi olarak çalışır ve { ok: true, ... } dönmelidir.
//   ok yoksa da test kalır: sonucu karşılaştırmayan bir kontrol, araç yanlış çalışsa bile geçerdi.
//   Dönen nesnenin geri kalanı hata mesajında görünür. Sayfada yakalanmamış bir hata da testi kaldırır.
import { test, expect } from "@playwright/test";
import { readdirSync } from "node:fs";

const KLASOR = new URL("./kontroller/", import.meta.url);

for (const dosya of readdirSync(KLASOR).filter(d => d.endsWith(".mjs")).sort()) {
  const maddeler = (await import(new URL(dosya, KLASOR).href)).default;

  test.describe(dosya.replace(".mjs", ""), () => {
    for (const m of maddeler) {
      test(m.name, async ({ browser, baseURL }) => {
        // telefon genişliğinde mobil tarayıcı gibi davran (dokunmatik değil, fare tıklaması)
        const en = m.width || 1280;
        const baglam = await browser.newContext({
          baseURL, locale: "tr-TR", timezoneId: "Europe/Istanbul",
          viewport: { width: en, height: m.height || (en < 768 ? 844 : 800) },
          isMobile: en < 768,
          colorScheme: m.koyu ? "dark" : "light",
          reducedMotion: "reduce"
        });
        const page = await baglam.newPage();
        const hatalar = [];
        page.on("pageerror", (e) => hatalar.push(e.message));
        try {
          await page.goto(m.url);
          await page.waitForLoadState("load");
          await page.waitForTimeout(m.wait || 900);
          const sonuc = await page.evaluate(`(async () => { ${m.expr} })()`);
          expect(hatalar, "sayfada hata").toEqual([]);
          expect(sonuc?.ok, JSON.stringify(sonuc)).toBe(true);
        } finally {
          await baglam.close();
        }
      });
    }
  });
}
