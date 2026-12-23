// Görünürlük ve kalite: klavye, koyu tema kontrastı, düzen kayması, telefonda yatay taşma.
import { test, expect } from "@playwright/test";
import { SAYFALAR, ac, KONTRAST_JS } from "./yardimci.mjs";

/* --- Klavye: fare olmadan da her şey seçilebilsin ------------------------- */
test.describe("klavye", () => {
  test("ürün kartı: Tab ile ada ulaşılır, Enter ürün sayfasını açar", async ({ page }) => {
    await ac(page, "katalog.html?kat=perde");
    const ilk = page.locator(".kart h3 a").first();
    const hedef = await ilk.getAttribute("href");
    // görsel bağlantısı sekme sırasında yok; ürün adı ve kalp düğmesi var
    expect(await page.locator(".kart .kart-gorsel").first().getAttribute("tabindex")).toBe("-1");
    for (let i = 0; i < 80 && !(await ilk.evaluate(e => e === document.activeElement)); i++) await page.keyboard.press("Tab");
    await expect(ilk).toBeFocused();
    await page.keyboard.press("Enter");
    await page.waitForURL("**/" + hedef);
    await expect(page.locator(".urun-bilgi h1")).toBeVisible();
  });

  test("renk düğmeleri: Tab ve Enter ile renk değişir, seçili durum okunur", async ({ page }) => {
    await ac(page, "urun/kadife-fon.html");
    const ikinci = page.locator("#renkler button").nth(1);
    const ad = await ikinci.getAttribute("aria-label");
    await page.locator("#renkler button").first().focus();
    await page.keyboard.press("Tab");
    await expect(ikinci).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(ikinci).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#renkler button").first()).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("#renkAdi")).toHaveText(ad);
  });

  test("görünüm düğmeleri: Enter ile renk önizlemeye geçer", async ({ page }) => {
    await ac(page, "urun/kadife-fon.html");
    const onizleme = page.locator('#sahneArac .cip[data-oda="0"]');
    await onizleme.focus();
    await page.keyboard.press("Enter");
    await expect(onizleme).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('#sahneArac .cip[data-oda="1"]')).toHaveAttribute("aria-pressed", "false");
  });

  test("İçeriğe geç: ilk Tab'da görünür, Enter odağı ana içeriğe taşır", async ({ page }) => {
    await ac(page, "index.html");
    await page.keyboard.press("Tab");
    const atla = page.locator(".atla");
    await expect(atla).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeFocused();
  });
});

/* --- Koyu tema ---------------------------------------------------------------- */
test.describe("koyu tema", () => {
  test.use({ colorScheme: "dark" });

  for (const [ad, adres] of [["ana sayfa", "index.html"], ["ürün sayfası", "urun/kadife-fon.html"], ["iletişim", "iletisim.html"]]) {
    test(`${ad}: footer ve duyuru koyu, yazı ve buton kontrastı ≥ 4,5`, async ({ page }) => {
      await ac(page, adres);
      const sonuc = await page.evaluate(`(() => { ${KONTRAST_JS}
        const koyu = (sec) => { const e = document.querySelector(sec); return e ? parlaklik(zemin(e)) < .05 : true; };
        // görünen, metin taşıyan öğeler: düz yazı, bağlantı, buton
        const yazilar = [...document.querySelectorAll("p, li, a, button, h1, h2, h3, label, span, b, dt, dd")]
          .filter(e => e.offsetParent && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()))
          .filter(e => !e.closest(".av, .atla, [aria-hidden=true]"));
        const dusuk = yazilar
          .map(e => ({ e, o: oran(getComputedStyle(e).color, zemin(e)) }))
          .filter(x => x.o < 4.5)
          .map(x => x.e.tagName.toLowerCase() + "." + [...x.e.classList].join(".") + " «" + x.e.textContent.trim().slice(0, 25) + "» " + x.o);
        return { footer: koyu("footer"), duyuru: koyu("#duyuru"), dusuk: dusuk.slice(0, 8), incelenen: yazilar.length };
      })()`);
      expect(sonuc.footer, "footer koyu").toBe(true);
      expect(sonuc.duyuru, "duyuru şeridi koyu").toBe(true);
      expect(sonuc.incelenen, "ölçülen yazı sayısı").toBeGreaterThan(30);
      expect(sonuc.dusuk, "kontrastı düşük yazılar").toEqual([]);
    });
  }
});

/* --- Düzen kayması (CLS) ----------------------------------------------------- */
// Sayfa açılırken içeriğin yer değiştirmesi; Google'ın "iyi" sınırı 0,1
// Kalırsa hata mesajında hangi öğenin ne kadar kaydığı görünür.
const CLS_OLC = `new Promise((bitir) => {
  let toplam = 0; const kayan = [];
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      if (e.hadRecentInput) continue;
      toplam += e.value;
      for (const s of e.sources) {
        const n = s.node, ad = n && n.nodeType === 1 ? n.tagName.toLowerCase() + (n.id ? "#" + n.id : "") + [...n.classList].map(x => "." + x).join("") : "metin";
        kayan.push(ad + " y " + Math.round(s.previousRect.y) + "→" + Math.round(s.currentRect.y) + " (" + e.value.toFixed(3) + ")");
      }
    }
  }).observe({ type: "layout-shift", buffered: true });
  setTimeout(() => bitir({ cls: +toplam.toFixed(3), kayan: kayan.slice(0, 6) }), 600);
})`;

// Yavaş telefon: sayfa betikler ve yazı tipleri gelmeden boyanır; önceden yeri ayrılmamış her şey burada kayar
test.describe("düzen kayması (yavaş telefon)", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  for (const adres of ["index.html", "katalog.html?kat=perde", "urun/kadife-fon.html", "iletisim.html", "hakkimizda.html"]) {
    test(`${adres}: CLS < 0,1`, async ({ page }) => {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 60, downloadThroughput: 1.6e6, uploadThroughput: 7e5 });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await page.goto(adres);
      await page.waitForLoadState("load");
      await page.waitForTimeout(800);
      const { cls, kayan } = await page.evaluate(CLS_OLC);
      expect(cls, "kayan öğeler: " + kayan.join(" | ")).toBeLessThan(0.1);
    });
  }
});

for (const [genislik, ad] of [[1280, "masaüstü"], [390, "telefon"]]) {
  test.describe(`düzen kayması (${ad})`, () => {
    test.use({ viewport: { width: genislik, height: genislik < 768 ? 844 : 800 } });
    for (const adres of ["index.html", "urunler.html", "katalog.html?kat=perde", "urun/kadife-fon.html", "urun.html?id=hali--kislik--desenli-kislik", "iletisim.html"]) {
      test(`${adres}: CLS < 0,1`, async ({ page }) => {
        await page.goto(adres);
        await page.waitForLoadState("load");
        await page.waitForTimeout(800);
        const { cls, kayan } = await page.evaluate(CLS_OLC);
        expect(cls, "kayan öğeler: " + kayan.join(" | ")).toBeLessThan(0.1);
      });
    }
  });
}

/* --- 390 px: hiçbir sayfa yana taşmasın --------------------------------------- */
test.describe("390 px", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true });
  for (const [ad, adres, ayar] of SAYFALAR) {
    test(`${ad}: yatay taşma yok`, async ({ page }) => {
      await ac(page, adres, ayar);
      const t = await page.evaluate(() => ({
        sayfa: document.documentElement.scrollWidth,
        pencere: document.documentElement.clientWidth,
        tasan: [...document.querySelectorAll("body *")].filter(e => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1 && getComputedStyle(e).position !== "fixed")
          .filter(e => !e.closest(".atla, [hidden]") && !e.parentElement.closest("[style*=overflow], .yatay-kay"))
          .slice(0, 5).map(e => e.tagName.toLowerCase() + "." + [...e.classList].join("."))
      }));
      expect(t.sayfa, "taşan: " + t.tasan.join(", ")).toBeLessThanOrEqual(t.pencere);
    });
  }
});
