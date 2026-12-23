/* ============================================================================
   ALTINDAĞ — KATALOG & ÜRÜN SAYFA MANTIĞI
   urunler.html · katalog.html · urun.html · favoriler.html
   ========================================================================== */
(function () {
  "use strict";
  const A = window.ALTINDAG;
  const CFG = window.ALTINDAG_CONFIG;
  const esc = A.esc;
  const V = A.visual;
  const qs = new URLSearchParams(location.search);
  const $ = (s, r = document) => r.querySelector(s);
  const kesifVar = () => !!(CFG.kesif && CFG.kesif.aktif);

  const kalpSVG = `<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.6-9.5-9C1 9 2.5 5.5 6 5.5c2 0 3.3 1.2 4 2.3.7-1.1 2-2.3 4-2.3 3.5 0 5 3.5 3.5 6.5C19 16.4 12 21 12 21z"/></svg>`;

  /* --- VİTRİN: config.js → vitrin listesi (bulunamayan kimlik atlanır) --- */
  // Liste yoksa ya da boşsa (ör. tarayıcıda eski config.js kalmışsa) her kategoriden ilk iki model.
  A.vitrin = function () {
    const liste = (CFG.vitrin || []).map(A.urunBul).filter(Boolean);
    if (liste.length) return liste;
    return A.kategoriler.flatMap(k => A.urunler.filter(u => u.kategori === k.key && u.one).slice(0, 2));
  };
  const vitrinde = (u) => A.vitrin().indexOf(u) > -1;

  /* --- ÜRÜN KARTI ------------------------------------------------- */
  // seciliRenk: ilgilendiklerim listesinde müşterinin seçtiği renk; kart o renkle gösterilir
  A.kartHTML = function (u, seciliRenk) {
    const ri = Math.max(0, u.renkler.findIndex(r => r.ad === seciliRenk));
    const aktif = A.fav.has(u.id) ? " aktif" : "";
    return `<article class="kart anim-yuksel" data-id="${u.id}">
      ${vitrinde(u) ? '<span class="rozet">Öne çıkan</span>' : ""}
      <button type="button" class="fav-btn${aktif}" data-fav="${u.id}" aria-label="${esc(u.ad)}: ilgilendiklerime ekle" aria-pressed="${!!aktif}">${kalpSVG}</button>
      <a class="kart-gorsel" href="${u.sayfa}" tabindex="-1" aria-hidden="true">${V.urun(u, u.renkler[ri].hex, { scene: !seciliRenk && u.one, renkIndex: ri, alt: "" })}</a>
      <div class="kart-govde">
        <span class="tur">${esc(u.turAd)}</span>
        <h3><a href="${u.sayfa}">${esc(u.ad)}</a></h3>
        <p class="not">${esc(u.malzeme)}</p>
        ${seciliRenk ? `<p class="secili-renk">Seçtiğiniz renk: <b>${esc(seciliRenk)}</b></p>` : ""}
        <div class="kart-renkler"><span class="gizli">Renkler: ${u.renkler.map(r => esc(r.ad)).join(", ")}</span>${u.renkler.map(r => `<i style="background:${r.hex}" title="${esc(r.ad)}" aria-hidden="true"></i>`).join("")}</div>
      </div>
    </article>`;
  };

  /* --- kategori vitrini için canlı bir görsel seç -------------- */
  const KAT_VITRIN = {
    perde: { id: "perde--fon--kadife-fon", renk: 1 },        // Lacivert kadife fon
    hali: { id: "hali--kislik--desenli-kislik", renk: 0, scene: true },
    zuccaciye: { id: "zuccaciye--tencere-tava--granit-tencere-seti", renk: 2 },
    "ev-tekstil": { id: "ev-tekstil--yatak-ortusu--kadife-yatak-ortusu", renk: 0 }
  };
  function katVitrinHTML(k) {
    const cfg = KAT_VITRIN[k.key];
    let u = cfg && A.urunBul(cfg.id);
    if (!u) u = A.urunler.find(x => x.kategori === k.key);
    const renk = u.renkler[(cfg && cfg.renk) || 0] || u.renkler[0];
    return V.urun(u, renk.hex, { scene: cfg ? cfg.scene : undefined, alt: "" });
  }

  function favDinle(kok) {
    (kok || document).addEventListener("click", (e) => {
      const b = e.target.closest("[data-fav]");
      if (!b) return;
      e.preventDefault();
      const ekli = A.fav.toggle(b.dataset.fav);
      b.classList.toggle("aktif", ekli);
      b.setAttribute("aria-pressed", ekli);
    });
  }

  /* =============================================================
     1) ÜRÜNLER SAYFASI  (4 kategori + öne çıkanlar)
     ============================================================= */
  function urunlerSayfasi() {
    const kutu = $("#urunler-kok"); if (!kutu) return;
    const katKart = A.kategoriler.map(k => `<a class="kat-kart anim-yuksel" href="katalog.html?kat=${k.key}">
        ${katVitrinHTML(k)}
        <span class="ok"><svg viewBox="0 0 24 24" width="18" fill="none" stroke="#fff" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
        <div><h3>${esc(k.ad)}</h3><p>${esc(k.kisa)}</p></div>
      </a>`).join("");

    const oneCikan = A.vitrin().map(u => A.kartHTML(u)).join("");

    kutu.innerHTML = `
      <section class="bolum" id="kategoriler">
        <div class="kap">
          <div class="bolum-bas"><div><span class="etiket">Kategoriler</span><h2>Ne arıyorsunuz?</h2></div>
          <p>Dört ana dünyada, aradığınız modele birkaç dokunuşla ulaşın.</p></div>
          <div class="izgara k2">${katKart}</div>
        </div>
      </section>
      <section class="bolum bitisik">
        <div class="kap">
          <div class="bolum-bas"><div><span class="etiket">Vitrin</span><h2>Öne çıkan modeller</h2></div>
          <a class="btn hayalet kucuk" href="#kategoriler">Tüm kategoriler</a></div>
          <div class="izgara k4">${oneCikan}</div>
        </div>
      </section>`;
    favDinle(kutu);
    A.animasyonTara();
  }

  /* =============================================================
     2) KATALOG SAYFASI  (?kat= , ?tur=)
     ============================================================= */
  function katalogSayfasi() {
    const kok = $("#katalog-kok"); if (!kok) return;
    const katKey = qs.get("kat");
    let turKey = qs.get("tur");
    const bulunan = A.kategoriler.find(k => k.key === katKey);
    // Adresteki kategori yanlışsa sessizce "Perde"yi göstermek yerine bunu söyle.
    if (katKey && !bulunan) {
      document.title = A.sayfaBasligi("Kategori bulunamadı");
      kok.innerHTML = `<div class="kap bos-durum"><h1>Kategori bulunamadı</h1><p><a class="btn" href="urunler.html">Ürünlere dön</a></p></div>`;
      return;
    }
    const kat = bulunan || A.kategoriler[0];
    const gecerliTur = kat.turler.find(t => t.key === turKey);
    if (!gecerliTur) turKey = null;

    document.title = A.sayfaBasligi(`${kat.ad}${gecerliTur ? " · " + gecerliTur.ad : ""}`);

    const turBar = `<div class="turler-bar">
      <a href="katalog.html?kat=${kat.key}" ${!turKey ? 'aria-current="page"' : ""}>Tümü</a>
      ${kat.turler.map(t => `<a href="katalog.html?kat=${kat.key}&tur=${t.key}" ${turKey === t.key ? 'aria-current="page"' : ""}>${esc(t.ad)}</a>`).join("")}
    </div>`;

    const liste = A.urunler.filter(u => u.kategori === kat.key && (!turKey || u.tur === turKey));
    const grid = liste.length
      ? `<div class="izgara k3">${liste.map(u => A.kartHTML(u)).join("")}</div>`
      : `<div class="bos-durum">Bu tür için henüz model eklenmedi.</div>`;

    const aktifTur = gecerliTur;
    kok.innerHTML = `
      <section class="ic-bas"><div class="kap">
        <div class="firca"><a href="urunler.html">Ürünler</a><span>/</span>
          <a href="katalog.html?kat=${kat.key}">${esc(kat.ad)}</a>
          ${aktifTur ? `<span>/</span><b>${esc(aktifTur.ad)}</b>` : ""}</div>
        <h1>${esc(aktifTur ? aktifTur.ad : kat.ad)}</h1>
        <p class="giris-metin">${esc(aktifTur ? aktifTur.kisa : kat.kisa)}</p>
      </div></section>
      <section class="bolum yakin"><div class="kap">
        ${turBar}
        <h2 class="gizli">Modeller</h2>
        <p class="liste-sayi">${liste.length} model listeleniyor · her modelde 5 renk</p>
        ${grid}
      </div></section>`;
    favDinle(kok);
    A.animasyonTara();
  }

  /* =============================================================
     3) ÜRÜN DETAY  (?id=)
     ============================================================= */
  function urunSayfasi() {
    const kok = $("#urun-kok"); if (!kok) return;
    // Ürün üç yoldan gelir: üretilmiş sayfa (body data-urun), eski adres (?id=)
    // ya da 404 sayfasının yönlendirmesi (?sayfa=, üretilmemiş yeni ürün için)
    const sayfaAdi = qs.get("sayfa");
    const u = A.urunBul(document.body.dataset.urun || qs.get("id"))
      || (sayfaAdi ? A.urunler.find(x => x.sayfa === "urun/" + sayfaAdi + ".html") : null);
    if (!u) { kok.innerHTML = `<div class="kap bos-durum"><h1>Ürün bulunamadı</h1><p><a class="btn" href="urunler.html">Ürünlere dön</a></p></div>`; return; }
    document.title = A.sayfaBasligi(`${u.ad} · ${u.turAd}`);
    // eski adresle açılsa da arama motoru ürünün kendi sayfasını esas alsın
    if (CFG.siteAdresi && !document.querySelector('link[rel="canonical"]')) {
      const c = document.createElement("link"); c.rel = "canonical"; c.href = CFG.siteAdresi + u.sayfa;
      document.head.appendChild(c);
    }

    // ürün ilgilendiklerim listesindeyse sayfa kayıtlı renkle açılır
    let renkIndex = Math.max(0, u.renkler.findIndex(r => r.ad === A.fav.renk(u.id)));
    let odaGorunum = true;

    kok.innerHTML = `
    <section class="ic-bas"><div class="kap">
      <div class="firca"><a href="urunler.html">Ürünler</a><span>/</span>
        <a href="katalog.html?kat=${u.kategori}">${esc(u.kategoriAd)}</a><span>/</span>
        <a href="katalog.html?kat=${u.kategori}&tur=${u.tur}">${esc(u.turAd)}</a></div>
    </div></section>
    <section class="bolum yakin"><div class="kap urun-duzen">
      <div>
        <div class="urun-sahne" id="sahne">${V.urun(u, u.renkler[0].hex, { buyuk: true, renkIndex: 0 })}</div>
        <div class="sahne-arac" id="sahneArac"></div>
        ${V.boyanir(u) || (u.foto && u.foto.length > 1) ? `<div class="mini-thumbs" id="thumbs" role="group" aria-label="Renge göre görünüm">
          ${u.renkler.map((r, i) => `<button type="button" data-ti="${i}" class="${i === 0 ? "aktif" : ""}" title="${esc(r.ad)}" aria-label="${esc(r.ad)}" aria-pressed="${i === 0}">${V.urun(u, r.hex, { scene: false, renkIndex: i, alt: "" })}</button>`).join("")}
        </div>` : ""}
      </div>
      <div class="urun-bilgi">
        <span class="alt-tur">${esc(u.turAd)}</span>
        <h1>${esc(u.ad)}</h1>
        <p>${esc(u.aciklama)}</p>

        <div class="renk-sec">
          <b id="renkBaslik">Renk seçenekleri (${u.renkler.length})</b>
          <div class="renk-nokta" id="renkler" role="group" aria-labelledby="renkBaslik">
            ${u.renkler.map((r, i) => `<button type="button" data-ri="${i}" class="${i === 0 ? "aktif" : ""}" style="background:${r.hex}" aria-label="${esc(r.ad)}" aria-pressed="${i === 0}"></button>`).join("")}
          </div>
          <div class="renk-adi" id="renkAdi" aria-live="polite">${esc(u.renkler[0].ad)}</div>
        </div>

        <h2 class="ara-baslik">Özellikler</h2>
        <table class="ozellik-tab"><tbody>
          ${u.ozellikler.map(o => `<tr><th>${esc(o.etiket)}</th><td>${esc(o.deger)}</td></tr>`).join("")}
        </tbody></table>

        <div class="bilgi-kutu">
          <p class="fiyat-not">Fiyatlar ölçü, model ve renge göre değişir. Size özel net fiyatı WhatsApp hattımızdan hemen iletiyoruz.</p>
          <a class="btn wa" id="bilgiAl" href="#" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" width="18" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1012 2zm0 2a8 8 0 11-4.1 14.9l-.3-.2-2.8.8.8-2.7-.2-.3A8 8 0 0112 4z"/></svg>
            Bu ürün için fiyat bilgisi al
          </a>
          <div class="ikili">
            <a class="btn hayalet kucuk" href="tel:${esc(CFG.iletisim.telefonLink)}">Telefonla ara</a>
            <button type="button" class="btn hayalet kucuk" id="favEkle" aria-pressed="${A.fav.has(u.id)}">${A.fav.has(u.id) ? "★ Listemde" : "☆ İlgileniyorum"}</button>
          </div>
          ${kesifVar() && (u.kategori === "perde" || u.kategori === "hali")
            ? `<a class="kesif-link" href="iletisim.html#kesif">Evinize gelip ölçelim: ücretsiz keşif iste →</a>` : ""}
        </div>

        <div class="olcu-arac" id="olcuArac"></div>
      </div>
    </div></section>
    <section class="bolum bitisik"><div class="kap">
      <div class="bolum-bas"><h2 class="bas-sifir">Benzer modeller</h2>
        <a class="btn hayalet kucuk" href="katalog.html?kat=${u.kategori}&tur=${u.tur}">Tüm ${esc(u.turAd)}</a></div>
      <div class="izgara k4" id="benzer"></div>
    </div></section>
    <div class="mobil-cta">
      <a class="btn wa" id="ctaWa" href="#" target="_blank" rel="noopener">${A.waIkon} WhatsApp'tan fiyat al</a>
      <a class="btn hayalet" href="tel:${esc(CFG.iletisim.telefonLink)}">Ara</a>
    </div>`;
    document.body.classList.add("cta-var");

    const sahne = $("#sahne", kok);
    const renkAdi = $("#renkAdi", kok);
    const bilgiAl = $("#bilgiAl", kok);
    let olcuYaz = () => {};

    function ciz() {
      const r = u.renkler[renkIndex];
      sahne.innerHTML = V.urun(u, r.hex, { scene: odaGorunum, buyuk: true, renkIndex });
      renkAdi.textContent = r.ad;
      bilgiAl.href = $("#ctaWa", kok).href = A.bilgiAlLink(u, r.ad);
      A.yardimMesaji = A.bilgiAlMesaj(u, r.ad);
      olcuYaz();   // ölçü mesajında da seçilen renk yazar
      $$("[data-ri], [data-ti]", kok).forEach(b => {
        const secili = +(b.dataset.ri ?? b.dataset.ti) === renkIndex;
        b.classList.toggle("aktif", secili); b.setAttribute("aria-pressed", secili);
      });
    }
    const $$ = (s, r) => Array.from(r.querySelectorAll(s));

    kok.addEventListener("click", (e) => {
      const rb = e.target.closest("[data-ri]"); const tb = e.target.closest("[data-ti]");
      if (!rb && !tb) return;
      renkIndex = +(rb || tb).dataset[rb ? "ri" : "ti"];
      // renk seçilince, rengin görünmesi için renk önizlemeye geç
      if (V.ikiGorunum(u) && odaGorunum) gorunumSec(false);
      ciz();
      // listedeki renk yalnız müşteri renk seçince değişir; sayfa açılışında yazılırsa kayıtlı renk silinirdi
      A.fav.renkAyarla(u.id, u.renkler[renkIndex].ad);
    });

    // sahne araç çubuğu: örnek fotoğraf / renk önizleme
    const arac = $("#sahneArac", kok);
    const notStil = `class="kucuk-not"`;
    function gorunumSec(oda) {
      odaGorunum = oda;
      arac.querySelectorAll("[data-oda]").forEach(x => {
        const secili = (x.dataset.oda === "1") === oda;
        x.classList.toggle("aktif", secili); x.setAttribute("aria-pressed", secili);
      });
    }
    if (V.ikiGorunum(u)) {
      arac.innerHTML = `<button type="button" class="cip aktif" data-oda="1" aria-pressed="true">Örnek fotoğraf</button>
        <button type="button" class="cip" data-oda="0" aria-pressed="false">Renk önizleme</button>
        <span ${notStil}>Renk seçince kumaş o renkte gösterilir</span>`;
      arac.addEventListener("click", (e) => {
        const c = e.target.closest("[data-oda]"); if (!c) return;
        gorunumSec(c.dataset.oda === "1"); ciz();
      });
    } else if (V.boyanir(u)) {
      arac.innerHTML = `<span ${notStil}>Renk seçtikçe önizleme değişir</span>`;
    } else if (!(u.foto && u.foto.length)) {
      arac.innerHTML = `<span ${notStil}>Fotoğraf temsilidir; tüm renkleri mağazamızda görebilirsiniz.</span>`;
    }

    // favori butonu (detay)
    const favBtn = $("#favEkle", kok);
    favBtn.addEventListener("click", () => {
      const ekli = A.fav.toggle(u.id, u.renkler[renkIndex].ad);
      favBtn.textContent = ekli ? "★ Listemde" : "☆ İlgileniyorum";
      favBtn.setAttribute("aria-pressed", ekli);
    });

    // ölçü yardımcısı
    const olcuKutu = $("#olcuArac", kok);
    olcuKutu.innerHTML = olcuAraci(u);
    olcuKutu.hidden = !olcuKutu.innerHTML;
    olcuYaz = olcuAracBagla(kok, u, () => u.renkler[renkIndex].ad);

    // benzer
    const benzer = A.urunler.filter(x => x.tur === u.tur && x.id !== u.id).slice(0, 4);
    const digerTur = benzer.length < 4 ? A.urunler.filter(x => x.kategori === u.kategori && x.tur !== u.tur).slice(0, 4 - benzer.length) : [];
    $("#benzer", kok).innerHTML = benzer.concat(digerTur).map(x => A.kartHTML(x)).join("");

    favDinle(kok);
    ciz();
    A.animasyonTara();
  }

  /* --- ÖLÇÜ & BİLGİ YARDIMCISI -------------------------------- */
  // Hangi ürün türünde hangi araç çıkar: data.js → olcu (perde, perde-duz, rustik, hali, hazir, adet, yatak, yalniz-adet, secim)
  const HALI_BOYLARI = [[80, 150], [120, 180], [160, 230], [200, 290], [240, 340]];
  const HAZIR_BOYLAR = [[160, 230], [200, 290]];   // "Hazır 6 m²" türünde satılan boylar
  const EN_AZ_CM = 20, EN_COK_CM = 2000;           // bu aralığın dışı yazım hatası sayılır, hesap yapılmaz
  const KISI = { tek: "Tek kişilik", cift: "Çift kişilik" };

  function olcuAraci(u) {
    const cm = (id, etiket, ornek) => `<label>${etiket} (cm)<input type="number" id="${id}" min="${EN_AZ_CM}" max="${EN_COK_CM}" inputmode="numeric" placeholder="ör. ${ornek}"></label>`;
    const adet = `<label>Adet<input type="number" id="oAdet" min="1" max="999" inputmode="numeric" value="1"></label>`;
    const arac = (baslik, not, alanlar, dugme) => `<h3>${baslik}</h3>
      ${not ? `<p class="arac-not">${not}</p>` : ""}
      <div class="olcu-grid">${alanlar}</div>
      <div class="olcu-cikti" id="oCikti"></div>
      <a class="btn wa kucuk" id="oWa" href="#" target="_blank" rel="noopener">${dugme}</a>`;
    const yaklasik = "Yaklaşık değer verir" + (kesifVar() ? " — kesin ölçü için ücretsiz keşif yapıyoruz." : "; kesin ölçüyü birlikte alırız.");

    switch (u.olcuTipi) {
      case "perde":
        return arac("Ölçü & kumaş yardımcısı", yaklasik, cm("oEn", "Pencere eni", 200) + cm("oBoy", "Pencere boyu", 250) + `
        <label>Pile sıklığı<select id="oKat">
          <option value="2">Az (2 kat) — düz görünüm</option>
          <option value="2.5" selected>Orta (2,5 kat) — dengeli</option>
          <option value="3">Sık (3 kat) — dolgun</option></select></label>
        <label>Model<input value="${esc(u.ad)}" readonly></label>`, "Bu ölçülerle bilgi al");
      case "perde-duz":   // zebra, stor, cam balkon: pile yok
        return arac("Ölçü yardımcısı", yaklasik, cm("oEn", "Pencere eni", 200) + cm("oBoy", "Pencere boyu", 250), "Bu ölçülerle bilgi al");
      case "rustik":      // askı borusu: yalnız en gerekir
        return arac("Ölçü yardımcısı", "Boru boyu pencerenin enine göre belirlenir.", cm("oEn", "Pencere eni", 200), "Bu ölçüyle bilgi al");
      case "hali":
      case "hazir":
        return arac("Halı ölçü yardımcısı", "Oda ölçünüze göre uygun " + (u.olcuTipi === "hazir" ? "hazır boyu" : "standart boyu") + " öneririz.",
          cm("oEn", "Oda / alan eni", 300) + cm("oBoy", "Oda / alan boyu", 400), "Önerilen boyla bilgi al");
      case "adet":
        return arac("Kaç kişilik?", "", `<label>Kişi sayısı<input type="number" id="oKisi" min="1" max="999" inputmode="numeric" placeholder="ör. 6"></label>
        <label>&nbsp;<span class="kucuk-not">Takımlar 6'lı satılır.</span></label>`, "Bu adetle bilgi al");
      case "yatak":       // model yalnız tek ya da çift kişilikse seçim sabittir
        return arac("Ölçü yardımcısı", "", (u.kisi ? `<label>Yatak<input value="${KISI[u.kisi]}" readonly></label>` : `<label>Yatak<select id="oYatak">
          <option value="tek">Tek kişilik</option>
          <option value="cift" selected>Çift kişilik</option>
          <option value="diger">Emin değilim</option></select></label>`) + adet, "Bu bilgiyle sor");
      case "yalniz-adet":
        return arac("Kaç adet?", "", adet, "Bu adetle bilgi al");
      case "secim": {
        const s = u.olcuSecenek;
        return s ? arac("Ölçü yardımcısı", "", `<label>${esc(s.etiket)}<select id="oSecim">${s.liste.map(x => `<option>${esc(x)}</option>`).join("")}</select></label>` + adet, "Bu bilgiyle sor") : "";
      }
      default:
        return "";
    }
  }

  // Girilen değerlere göre ekranda görünecek metin ve WhatsApp mesajı: { metin, mesaj }
  function olcuCevabi(u, renk, deger) {
    const urun = `"${u.ad}" (${renk})`;
    const genel = `Merhaba, "${u.ad} – ${u.turAd}" (${renk}) için bilgi almak istiyorum.`;
    const sayi = (n) => n.toLocaleString("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const adet = Math.min(999, Math.max(1, Math.floor(+deger("#oAdet")) || 1));
    const tamam = (metin, mesaj) => ({ metin, mesaj });
    const bekle = (metin) => ({ metin, mesaj: genel });

    // en ve boy alanları: boşsa yönlendirme, aralık dışındaysa uyarı; ikisi de uygunsa null
    const eksik = (alanlar, yonlendirme) => {
      const d = alanlar.map(a => deger(a));
      if (d.some(x => x === "")) return bekle(yonlendirme);
      if (d.some(x => !(+x >= EN_AZ_CM && +x <= EN_COK_CM))) return bekle(`Ölçüyü kontrol edin: santimetre olarak ${EN_AZ_CM} ile ${EN_COK_CM} arasında olmalı.`);
      return null;
    };
    const en = +deger("#oEn"), boy = +deger("#oBoy");

    switch (u.olcuTipi) {
      case "perde": {
        const kat = +deger("#oKat"), katYazi = String(kat).replace(".", ",");
        return eksik(["#oEn", "#oBoy"], "Ölçüleri girin, yaklaşık kumaş miktarını hesaplayalım.") || tamam(
          `Yaklaşık <b>${sayi(en * kat / 100)} m</b> kumaş gerekir (${en}×${boy} cm, ${katYazi} kat pile). Dikiş, kurşun bant ve montaj dahil fiyatı iletelim.`,
          `Merhaba, ${urun} perdesi için ${en}x${boy} cm ölçü ve ${katYazi} kat pile ile fiyat bilgisi almak istiyorum.`);
      }
      case "perde-duz":
        return eksik(["#oEn", "#oBoy"], "Ölçüleri girin, yaklaşık alanı hesaplayalım.") || tamam(
          `Yaklaşık <b>${sayi(en * boy / 10000)} m²</b> (${en}×${boy} cm). Bu ölçüye göre net fiyatı iletelim.`,
          `Merhaba, ${urun} perdesi için ${en}x${boy} cm ölçüyle fiyat bilgisi almak istiyorum.`);
      case "rustik":
        return eksik(["#oEn"], "Pencere enini girin, mesajınızı hazırlayalım.") || tamam(
          `<b>${en} cm</b> pencere eni için uygun boru takımının fiyatını iletelim.`,
          `Merhaba, ${urun} için pencere enim ${en} cm, fiyat bilgisi almak istiyorum.`);
      case "hali":
      case "hazir": {
        const hazir = u.olcuTipi === "hazir";
        const e = eksik(["#oEn", "#oBoy"], "Ölçüleri girin, uygun halı boyunu önerelim.");
        if (e) return e;
        // kısa kenar halının enine, uzun kenar boyuna karşılık gelir; her kenarda en az 20 cm zemin kalsın
        const kisa = Math.min(en, boy), uzun = Math.max(en, boy);
        const uygun = (hazir ? HAZIR_BOYLAR : HALI_BOYLARI).filter(([a, b]) => a <= kisa - 40 && b <= uzun - 40);
        if (!uygun.length) return hazir
          ? tamam(`Hazır boylar (${HAZIR_BOYLAR.map(b => b.join("×")).join(" ve ")} cm) bu alana büyük gelir. <a href="katalog.html?kat=hali">Diğer halılara bakın</a> ya da bize sorun.`,
            `Merhaba, ${en}x${boy} cm alanım var; ${urun} halısının hazır boyları büyük geliyor, hangi halıyı önerirsiniz?`)
          : tamam("Bu alan standart halı boylarından küçük; yolluk ya da özel ölçü öneririz.",
            `Merhaba, ${en}x${boy} cm alan için ${urun} halısını özel ölçüde düşünüyorum, fiyat bilgisi alabilir miyim?`);
        const [a, b] = uygun[uygun.length - 1];
        const pay = Math.floor(Math.min(kisa - a, uzun - b) / 2);
        return tamam(`Bu alan için <b>${a}×${b} cm</b> halı dengeli durur (kenarlarda en az ~${pay} cm zemin kalır).`,
          `Merhaba, ${en}x${boy} cm alan için ${urun} halısını ${a}x${b} cm ölçüde düşünüyorum, fiyat bilgisi alabilir miyim?`);
      }
      case "adet": {
        const kisi = Math.min(999, Math.floor(+deger("#oKisi")));
        if (!(kisi > 0)) return bekle("Kişi sayısını girin, kaç takım gerektiğini hesaplayalım.");
        const takim = Math.ceil(kisi / 6);
        return tamam(takim === 1 ? `<b>1 adet 6'lı takım</b> yeterli olur.` : `<b>${takim} adet 6'lı takım</b> (${takim * 6} kişilik) uygun olur.`,
          `Merhaba, ${kisi} kişilik kullanım için ${urun} ürününden ${takim} adet 6'lı takım düşünüyorum, fiyat bilgisi alabilir miyim?`);
      }
      case "yatak": {
        const kisi = u.kisi || deger("#oYatak");
        if (kisi === "diger") return tamam(`${adet} adet, <b>ölçüsü mağazada birlikte belirlenecek</b>.`, `Merhaba, ${urun} ürününden ${adet} adet için ölçü konusunda bilgi almak istiyorum.`);
        const boyut = (u.olcuSecenek || {})[kisi];
        const olcu = KISI[kisi].toLocaleLowerCase("tr") + (boyut ? `, ${boyut}` : "");
        return tamam(`${adet} adet, <b>${olcu}</b>.`, `Merhaba, ${urun} ürününden ${adet} adet, ${olcu} olarak bilgi almak istiyorum.`);
      }
      case "yalniz-adet":
        return tamam(`<b>${adet} adet</b> için fiyatı iletelim.`, `Merhaba, ${urun} ürününden ${adet} adet için bilgi almak istiyorum.`);
      default: {
        const secim = deger("#oSecim");
        return tamam(`${adet} adet, <b>${esc(secim)}</b>.`, `Merhaba, ${urun} ürününden ${adet} adet, ${secim} olarak bilgi almak istiyorum.`);
      }
    }
  }

  // Aracı bağlar; dönen fonksiyon cevabı yeniden yazar (renk değişince çağrılır)
  function olcuAracBagla(kok, u, renkAdi) {
    const cikti = $("#oCikti", kok), wa = $("#oWa", kok);
    if (!cikti) return () => {};
    const deger = (sec) => { const e = $(sec, kok); return e ? e.value.trim() : ""; };
    const yaz = () => {
      const c = olcuCevabi(u, renkAdi(), deger);
      cikti.innerHTML = c.metin;
      wa.href = A.wa(c.mesaj);
    };
    kok.querySelectorAll("#olcuArac input, #olcuArac select").forEach(i => i.addEventListener("input", yaz));
    yaz();
    return yaz;
  }

  /* =============================================================
     4) FAVORİLER SAYFASI
     ============================================================= */
  function favoriSayfasi() {
    const kok = $("#fav-kok"); if (!kok) return;
    let ilce = "";   // liste yeniden çizilince kaybolmasın
    function ciz() {
      const ids = A.fav.list();
      const urunler = ids.map(A.urunBul).filter(Boolean);
      if (!urunler.length) {
        kok.innerHTML = `<section class="bolum"><div class="kap bos-durum">
          <h1>İlgilendikleriniz burada birikir</h1>
          <p>Beğendiğiniz ürünlerdeki ♡ simgesine dokunun; sonra hepsini tek mesajla WhatsApp'tan sorun.</p>
          <a class="btn" href="urunler.html">Ürünlere göz at</a></div></section>`;
        return;
      }
      const satirlar = urunler.map(u => {
        const renk = A.fav.renk(u.id);
        return `${u.ad} – ${u.turAd}${renk ? " – " + renk : ""}`;
      }).join("\n• ");
      const waMsg = () => `${CFG.bilgiAl.favoriMesajBasi}\n• ${satirlar}` + (ilce ? `\nİlçem: ${ilce}` : "");
      kok.innerHTML = `<section class="bolum"><div class="kap">
        <div class="bolum-bas"><div><span class="etiket">Liste</span><h1 class="bas-sifir">İlgilendiklerim (${urunler.length})</h1></div>
        <div class="fav-gonder">
          <label class="fav-ilce">İlçeniz <span>(isteğe bağlı, mesaja eklenir)</span>
            <input id="favIlce" maxlength="60" placeholder="Ör. Merkez" value="${esc(ilce)}"></label>
          <div class="buton-satir">
            <a class="btn wa" id="favWa" href="${A.wa(waMsg())}" target="_blank" rel="noopener">Hepsini WhatsApp'tan sor</a>
            <button type="button" class="btn hayalet kucuk" id="favTemizle">Listeyi temizle</button>
          </div>
        </div></div>
        <h2 class="gizli">Listedeki ürünler</h2>
        <div class="izgara k3">${urunler.map(u => A.kartHTML(u, A.fav.renk(u.id))).join("")}</div>
      </div></section>`;
      $("#favIlce", kok).addEventListener("input", (e) => { ilce = e.target.value.trim(); $("#favWa", kok).href = A.wa(waMsg()); });
      $("#favTemizle", kok).addEventListener("click", () => { A.fav.clear(); ciz(); });
      A.animasyonTara();
    }
    favDinle(kok);
    window.addEventListener("fav-degisti", ciz);
    ciz();
  }

  /* =============================================================
     0) ANA SAYFA VİTRİNİ
     ============================================================= */
  function anaSayfa() {
    const hg = $("#hero-gorsel");
    if (hg) {
      const secim = [
        // ilki telefonda tek başına görünür; kategori kartındaki fon fotoğrafını tekrarlamasın
        { id: "perde--tul--ada-tul", renk: 0, scene: true },
        { id: "hali--mevsimlik--klasik-mevsimlik", renk: 0, scene: false },
        { id: "zuccaciye--caydanlik--bakir-gorunumlu-caydanlik", renk: 0 }
      ];
      hg.innerHTML = secim.map(s => {
        const u = A.urunBul(s.id) || A.urunler[0];
        return `<div class="hg">${V.urun(u, u.renkler[s.renk].hex, { scene: s.scene })}</div>`;
      }).join("");
    }
    const kk = $("#ana-kategoriler");
    if (kk) {
      kk.innerHTML = A.kategoriler.map(k => `<a class="kat-kart anim-yuksel" href="katalog.html?kat=${k.key}">
          ${katVitrinHTML(k)}
          <span class="ok"><svg viewBox="0 0 24 24" width="18" fill="none" stroke="#fff" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
          <div><h3>${esc(k.ad)}</h3><p>${esc(k.kisa)}</p></div></a>`).join("");
    }
    const vk = $("#ana-vitrin");
    if (vk) {
      vk.innerHTML = A.vitrin().map(u => A.kartHTML(u)).join("");
      favDinle(vk);
    }
    if (kk || vk) A.animasyonTara();
  }

  /* --- yönlendirme -------------------------------------------- */
  function init() {
    anaSayfa();
    urunlerSayfasi();
    katalogSayfasi();
    urunSayfasi();
    favoriSayfasi();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
