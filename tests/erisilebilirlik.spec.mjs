// Erişilebilirlik: axe taraması (WCAG 2.1 A/AA), açık ve koyu temada, masaüstü ve telefon genişliğinde.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { SAYFALAR, ac } from "./yardimci.mjs";

for (const tema of ["light", "dark"]) {
  for (const [ad, adres, ayar] of SAYFALAR) {
    test(`axe: ${ad} (${tema === "light" ? "açık" : "koyu"} tema)`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: tema, reducedMotion: "reduce" });
      await ac(page, adres, ayar);
      const sonuc = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"])
        .analyze();
      const ozet = sonuc.violations.map(v => `${v.id} (${v.impact}): ${v.nodes.length} öğe → ${v.nodes.slice(0, 3).map(n => n.target.join(" ")).join(" | ")}`);
      expect(ozet, ozet.join("\n")).toEqual([]);
    });
  }
}
