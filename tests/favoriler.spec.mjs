// İlgilendiklerim: sayfadan sayfaya geçerken kayıtlar korunur (tek sayfalık kontroller: kontroller/favori.mjs).
import { test, expect } from "@playwright/test";

const kayitlar = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("altindag_favoriler") || "[]"));

test("kayıtlı renk ürün yeniden açılınca silinmez, sayfa o renkle açılır", async ({ page }) => {
  await page.goto("urun/kadife-fon.html");
  await page.click('[data-ri="1"]');
  await page.click("#favEkle");
  expect(await kayitlar(page)).toEqual([{ id: "perde--fon--kadife-fon", renk: "Lacivert" }]);
  await page.goto("index.html");
  await page.goto("urun/kadife-fon.html");
  await expect(page.locator("#renkAdi")).toHaveText("Lacivert");
  await expect(page.locator("#renkler [aria-pressed=true]")).toHaveAttribute("aria-label", "Lacivert");
  expect(decodeURIComponent(await page.locator("#bilgiAl").getAttribute("href"))).toContain("(Lacivert)");
  expect(await kayitlar(page)).toEqual([{ id: "perde--fon--kadife-fon", renk: "Lacivert" }]);
});

test("karttan eklenen üründe sayfa açılınca renk uydurulmaz", async ({ page }) => {
  await page.goto("katalog.html?kat=perde&tur=fon");
  await page.click('[data-fav="perde--fon--kadife-fon"]');
  await page.goto("urun/kadife-fon.html");
  await expect(page.locator("#renkAdi")).toHaveText("Bordo");
  expect(await kayitlar(page)).toEqual([{ id: "perde--fon--kadife-fon", renk: null }]);
});
