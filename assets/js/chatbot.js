/* ============================================================================
   ALTINDAĞ — HIZLI YARDIM (kural tabanlı)
   ----------------------------------------------------------------------------
   Sağ alttaki yeşil balon: en üstte WhatsApp düğmesi, altında sık sorulanlar.
   Menü/buton akışı + basit anahtar kelime eşleştirme.
   İleride yapay zekâ: CFG.chatbotAI.aktif = true yapıp endpoint tanımlayın;
   yanit() fonksiyonu otomatik olarak oraya sorar (aşağıda hazır kanca var).
   ========================================================================== */
(function () {
  "use strict";
  const A = window.ALTINDAG;
  const CFG = window.ALTINDAG_CONFIG;
  const esc = A.esc;
  const kesifVar = A.kesifVar;

  // Mağazanın kuralını bilmediğimiz konular (kargo, taksit…): cevap uydurulmaz, konusu hazır yazılmış
  // WhatsApp mesajı açılır. Mağaza bir konuyu netleştirince ilgili düğümün mesajı buraya yazılabilir.
  const magazayaSor = (baslik, konu) => ({
    mesaj: `<b>${baslik}</b> konusunda size yanlış bilgi vermek istemeyiz; en doğru cevabı mağazamız WhatsApp'tan verir.`,
    secenekler: [
      { e: "WhatsApp'tan sor", url: () => A.wa(`Merhaba, web sitenizden yazıyorum; ${konu} hakkında bilgi almak istiyorum.`) },
      { e: "◀ Ana menü", git: "ana" }
    ]
  });

  /* --- akış düğümleri ------------------------------------------------ */
  const NODES = {
    ana: {
      mesaj: `Merhaba! 👋 Sık sorulan konulara buradan hızlıca bakabilirsiniz. Bir kişiyle konuşmak isterseniz yukarıdaki <b>WhatsApp'tan yaz</b> düğmesini kullanın.`,
      secenekler: [
        { e: "📐 Nasıl ölçü alınır?", git: "olcu" },
        { e: "🪟 Perde modelleri", git: "perde" },
        { e: "🧶 Halı modelleri", git: "hali" },
        { e: "🛏️ Ev tekstili modelleri", git: "tekstil" },
        { e: "🍽️ Züccaciye modelleri", git: "zuccaciye" },
        { e: "🏬 Hakkımızda", git: "hakkinda" },
        { e: "📞 İletişim / adres", git: "iletisim" }
      ]
    },

    olcu: {
      mesaj: "Hangi ürün için ölçü almak istiyorsunuz?",
      secenekler: [
        { e: "Perde ölçüsü", git: "olcu_perde" },
        { e: "Halı ölçüsü", git: "olcu_hali" },
        { e: "Yatak örtüsü / nevresim", git: "olcu_tekstil" },
        { e: "◀ Ana menü", git: "ana" }
      ]
    },
    olcu_perde: {
      mesaj: [
        "🪟 <b>Perde ölçüsü almak</b>",
        "1) <b>En:</b> Kornişin/rayın bir ucundan diğer ucuna ölçün. Pencereden ~15–20 cm geniş olması güzel durur.",
        "2) <b>Boy:</b> Kornişten istediğiniz bitiş noktasına (pervaz altı, radyatör üstü ya da yere kadar) ölçün.",
        "3) <b>Pile payı:</b> Dolgun görünüm için eni <b>2–3 kat</b> alınır. Biz hesaplıyoruz, siz sadece pencere ölçüsünü söyleyin.",
        "İpucu: Ürün sayfalarındaki <i>“Ölçü & kumaş yardımcısı”</i> kutusuna ölçüyü girip yaklaşık kumaş miktarını görebilirsiniz.",
        kesifVar() ? "Emin değilseniz <b>ücretsiz keşif</b> yapıyoruz: evinize gelip ölçüyoruz." : ""
      ],
      seceneklerFn: () => [
        { e: "Perde modellerine git", git: "perde" },
        kesifVar()
          ? { e: "Ücretsiz keşif iste", url: () => "iletisim.html#kesif" }
          : { e: "WhatsApp'tan sor", url: () => A.wa("Merhaba, web sitenizden yazıyorum; perde ölçüsü konusunda yardım istiyorum.") },
        { e: "◀ Ana menü", git: "ana" }
      ]
    },
    olcu_hali: {
      mesaj: [
        "🧶 <b>Halı ölçüsü almak</b>",
        "• Odanın <b>en</b> ve <b>boy</b> ölçüsünü alın.",
        "• Genel kural: halının kenarında her yönde <b>15–25 cm zemin</b> görünmesi şık durur.",
        "• Oturma grubunda en az sehpa + koltukların ön ayakları halının üstünde olmalı.",
        "• Standart boylar: 80×150, 120×180, 160×230, 200×290, 240×340 cm.",
        "Ürün sayfasındaki <i>“Halı ölçü yardımcısı”</i> oda ölçünüze göre boy önerir."
      ],
      secenekler: [
        { e: "Halı modellerine git", git: "hali" },
        { e: "WhatsApp'tan sor", url: () => A.wa("Merhaba, odam için uygun halı ölçüsü konusunda yardım istiyorum.") },
        { e: "◀ Ana menü", git: "ana" }
      ]
    },
    olcu_tekstil: {
      mesaj: [
        "🛏️ <b>Yatak örtüsü / nevresim ölçüsü</b>",
        "• <b>Tek kişilik</b> yatak: 90–120 cm genişlik → örtü ~180×240 cm, nevresim 160×220 cm.",
        "• <b>Çift kişilik</b> yatak: 140–160 cm genişlik → örtü ~240×260 cm, nevresim 200×220 cm.",
        "• Yatak yüksekliği fazlaysa (baza + yatak) bir üst ölçüyü tercih edin.",
        "Havlularda: yüz 50×90, banyo 70×140, büyük banyo 90×150 cm."
      ],
      secenekler: [
        { e: "Ev tekstili modelleri", git: "tekstil" },
        { e: "◀ Ana menü", git: "ana" }
      ]
    },

    kesif: {
      mesaj: [
        "📐 <b>Ücretsiz keşif</b>",
        "Perde ve halı için evinize gelip ölçü alıyor, öneri sunuyoruz.",
        "İlçenizi ve uygun gününüzü seçin; mesajınız WhatsApp'ta hazır açılır."
      ],
      secenekler: [
        { e: "Ücretsiz keşif iste", url: () => "iletisim.html#kesif" },
        { e: "WhatsApp'tan sor", url: () => A.wa("Merhaba, web sitenizden yazıyorum; ücretsiz keşif hakkında bilgi almak istiyorum.") },
        { e: "◀ Ana menü", git: "ana" }
      ]
    },
    evde_olcu: magazayaSor("Evde ölçü", "evde ölçü alınması"),
    kargo: magazayaSor("Kargo ve teslimat", "kargo ve teslimat"),
    montaj: magazayaSor("Montaj", "montaj"),
    taksit: magazayaSor("Ödeme ve taksit", "ödeme ve taksit seçenekleri"),
    iade: magazayaSor("İade ve değişim", "iade ve değişim"),
    fiyat: {
      mesaj: "Fiyatlar ürün, ölçü ve renge göre değişiyor. Size <b>net fiyatı</b> WhatsApp'tan hemen iletelim:",
      secenekler: [
        { e: "WhatsApp'a bağlan", url: () => A.wa("Merhaba, bir ürünün fiyatını öğrenmek istiyorum.") },
        { e: "◀ Ana menü", git: "ana" }
      ]
    },

    perde: { mesajFn: () => turMesaj("perde"), seceneklerFn: () => turSecenek("perde") },
    hali: { mesajFn: () => turMesaj("hali"), seceneklerFn: () => turSecenek("hali") },
    tekstil: { mesajFn: () => turMesaj("ev-tekstil"), seceneklerFn: () => turSecenek("ev-tekstil") },
    zuccaciye: { mesajFn: () => turMesaj("zuccaciye"), seceneklerFn: () => turSecenek("zuccaciye") },

    hakkinda: {
      mesaj: [
        `🏬 <b>${esc(CFG.marka)}</b>`,
        `${esc(CFG.kurulusYili)} yılından bu yana perde, halı, züccaciye ve ev tekstilinde; kaliteyi, doğru ürünü ve dürüst fiyatı bir araya getiriyoruz.`,
        "Bu site, mağazamızın vitrinini cebinize taşır: ürünleri inceleyin, renkleri deneyin, beğendiklerinizi listeleyin — fiyat için bize yazın.",
        kesifVar() ? "Ücretsiz keşif, ölçü ve montaj (perde) hizmeti veriyoruz." : "Perdede ölçü ve montaj hizmeti veriyoruz."
      ],
      secenekler: [
        { e: "Hakkımızda sayfası", url: () => "hakkimizda.html" },
        { e: "◀ Ana menü", git: "ana" }
      ]
    },
    iletisim: {
      mesajFn: () => [
        "📞 <b>İletişim</b>",
        `Telefon: <a href="tel:${esc(CFG.iletisim.telefonLink)}">${esc(CFG.iletisim.telefon)}</a>`,
        `WhatsApp: <a href="${A.wa("Merhaba, bilgi almak istiyorum.")}" target="_blank" rel="noopener">hemen yaz</a>`,
        CFG.iletisim.eposta ? `E-posta: <a href="mailto:${esc(CFG.iletisim.eposta)}">${esc(CFG.iletisim.eposta)}</a>` : "",
        `Adres: ${esc(CFG.iletisim.adres)}`,
        "Çalışma saatleri: " + CFG.iletisim.calismaSaatleri.map(s => `${esc(s.gun)} ${esc(s.saat)}`).join(" · ")
      ],
      secenekler: [
        { e: "İletişim sayfası", url: () => "iletisim.html" },
        { e: "WhatsApp'a bağlan", url: () => A.wa("Merhaba, bilgi almak istiyorum.") },
        { e: "◀ Ana menü", git: "ana" }
      ]
    }
  };

  function turMesaj(kat) {
    const k = A.kategoriler.find(x => x.key === kat);
    return [`<b>${esc(k.ad)}</b> — ${esc(k.kisa)}`, "Hangi türe bakalım? (Sizi doğrudan modellere götürürüm)"];
  }
  function turSecenek(kat) {
    const k = A.kategoriler.find(x => x.key === kat);
    const arr = k.turler.map(t => ({ e: t.ad, url: () => `katalog.html?kat=${k.key}&tur=${t.key}` }));
    arr.push({ e: `Tüm ${k.ad}`, url: () => `katalog.html?kat=${k.key}` });
    arr.push({ e: "◀ Ana menü", git: "ana" });
    return arr;
  }

  /* --- anahtar kelime eşleştirme --------------------------------- */
  // Türkçe harfleri sadeleştir: "ÜCRET", "ucret" ve "FIYAT" (küçülünce "fıyat") aynı kelimeye iner
  const sade = (m) => m.toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, h => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" }[h]));

  function eslesme(metin) {
    const t = sade(metin);
    // Kelime içinde değil kelime başında ara: "telefon" içindeki "fon" perdeye gitmesin.
    const kelimeler = t.split(/[^a-z0-9]+/).filter(Boolean);
    // aranan kelimeler sadeleştirilmiş yazılır
    const har = (arr) => arr.some(w => w.includes(" ") ? t.includes(w) : kelimeler.some(k => k.startsWith(w)));
    // "halı" sadeleşince "hali" olur; "halinde" ile karışmasın diye ı ile yazılmış hâli ya da tam kelime aranır
    const hali = () => metin.toLocaleLowerCase("tr").split(/[^a-zçğıöşü0-9]+/).some(k => k.startsWith("halı")) ||
      kelimeler.some(k => /^hali(lar\w*|ya|yi)?$/.test(k));

    // Önce niyet: ürün adı geçse bile soru bir hizmet, fiyat ya da iletişimse ona cevap ver.
    // Hizmetler fiyattan ve evde ölçüden önce gelir: "ücretsiz kargo" fiyat, "montaj için eve geliyor musunuz" keşif değildir.
    const evdeOlcu = kesifVar() ? "kesif" : "evde_olcu";
    if (har(["kesif", "kesfe"])) return evdeOlcu;
    if (har(["montaj", "monte", "kurulum", "takiyor", "takar", "usta"])) return "montaj";
    // "konum gönderir misiniz", "fotoğraf gönderir misiniz" kargo sorusu değildir
    if (har(["kargo", "teslim", "yolluyor", "kac gunde"]) || (har(["gonderi"]) && !har(["foto", "resim", "video", "katalog", "konum", "adresi"]))) return "kargo";
    if (har(["taksit", "kredi", "kart gec", "odeme", "pesin"])) return "taksit";
    // "perdemi değiştirmek istiyorum" diyen yeni perde arıyordur; o yüzden "değiştir" tek başına aranmaz
    if (har(["iade", "degisim", "degistirebil", "degistiriyor mus", "geri al", "geri ver"])) return "iade";
    if (har(["fiyat", "kac para", "kac lira", "kac tl", "kaca"]) || /\bne kadar(a|dan)?\b(?! (kumas|sur|zaman|gun|metre|olmali))/.test(t)) return "fiyat";
    // Evde ölçü: "eve gelir misiniz", "ölçü almaya geliyor musunuz", "ölçü alıyor musunuz", "ücretsiz ölçü".
    // Gelenin "siz" olması aranır; "bu ölçü büyük gelir mi" ya da "ürün eve geliyor mu" keşif sorusu değildir.
    const sizGelin = /\bgel(ip|seniz|meniz|\w* m[iu]s[iu]n|\w*s[iu]n[iu]z)/.test(t);
    const eve = kelimeler.some(k => ["eve", "evime", "evimize", "adresime", "adresimize"].includes(k));
    if ((sizGelin && (eve || har(["olcu", "olcm"]))) || /\bolcu\w* al\w* m[iu]s[iu]n/.test(t) || har(["yerinde olcu"]) ||
      (har(["ucretsiz"]) && har(["olcu"])) || (har(["ucret"]) && har(["olcu al"]))) return evdeOlcu;
    if (eve && har(["gel"])) return "kargo";
    if (har(["ucret"])) return "fiyat";
    if (har(["iletisim", "adres", "telefon", "numara", "nerede", "konum", "acik mi", "aciksiniz", "kacta", "saat", "whatsapp"])) return "iletisim";
    if (har(["olcu", "nasil olc", "kac metre", "ne kadar kumas", "ebat"])) {
      if (har(["perde", "tul", "fon", "zebra", "stor"])) return "olcu_perde";
      if (hali()) return "olcu_hali";
      if (har(["nevresim", "yatak", "ortu", "havlu", "battaniye", "yorgan"])) return "olcu_tekstil";
      return "olcu";
    }
    if (har(["perde", "tul", "guneslik", "fon", "zebra", "stor", "cam balkon", "cambalkon", "rustik"])) return "perde";
    // yolluk, paspas ve halı örtüsü katalogda Ev Tekstili'ndedir, o yüzden halıdan önce bakılır
    if (har(["yolluk", "yollug", "paspas", "hali ortu"])) return "tekstil";
    if (har(["kilim", "shaggy"]) || hali()) return "hali";
    if (har(["havlu", "bornoz", "nevresim", "carsaf", "yasti", "battaniye", "yorgan", "yatak ortu", "koltuk", "pike", "tekstil"])) return "tekstil";
    // "bardak" ve "bardağı", "bıçak" ve "bıçağı": ekte k harfi ğ olur, o yüzden kökler kısa yazılır
    if (har(["caydanli", "barda", "fincan", "bica", "tencere", "tava", "zuccaciye"])) return "zuccaciye";
    if (har(["hakkinda", "kimsiniz", "magaza", "ne zaman kur"])) return "hakkinda";
    if (har(["merhaba", "selam", "gunaydin", "iyi gunler", "iyi aksamlar", "kolay gelsin"])) return "ana";
    return null;
  }

  /* --- arayüz -------------------------------------------------- */
  let acik = false, pencere, akis, btn;

  function mount() {
    btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cb-ac";
    btn.setAttribute("aria-label", "Hızlı yardım ve WhatsApp");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "cbPencere");
    btn.innerHTML = A.waIkon;
    document.body.appendChild(btn);

    pencere = document.createElement("section");
    pencere.id = "cbPencere";
    pencere.className = "cb-pencere kapali"; pencere.hidden = true;
    pencere.setAttribute("role", "dialog");
    pencere.setAttribute("aria-label", "Hızlı yardım");
    pencere.innerHTML = `
      <div class="cb-bas"><b>Hızlı yardım</b>
        <button type="button" aria-label="Kapat" data-kapat>×</button></div>
      <div class="cb-wa">
        <span>Bir kişiyle konuşun</span>
        <a class="btn wa kucuk" id="cbWa" href="#" target="_blank" rel="noopener">${A.waIkon} WhatsApp'tan yaz</a>
      </div>
      <div class="cb-akis" id="cbAkis" role="log" aria-live="polite"></div>
      <form class="cb-girdi" id="cbForm" autocomplete="off">
        <input id="cbInput" placeholder="Sorunuzu yazın… (ör. zebra perde)" aria-label="Sorunuz">
        <button type="submit" aria-label="Gönder">➤</button>
      </form>`;
    document.body.appendChild(pencere);
    akis = pencere.querySelector("#cbAkis");

    btn.addEventListener("click", () => ac(!acik));
    pencere.querySelector("[data-kapat]").addEventListener("click", () => ac(false));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && acik) ac(false); });
    pencere.querySelector("#cbForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = pencere.querySelector("#cbInput");
      const v = inp.value.trim(); if (!v) return;
      inp.value = "";
      benMesaj(v);
      cevapla(v);
    });
  }

  function ac(durum) {
    acik = durum;
    btn.setAttribute("aria-expanded", durum);
    if (durum) {
      pencere.querySelector("#cbWa").href = A.wa(A.yardimMesaji);
      pencere.hidden = false;
      const raf = window.requestAnimationFrame || (cb => setTimeout(cb, 16));
      raf(() => pencere.classList.remove("kapali"));
      if (!akis.childElementCount) goster("ana");
      // dokunmatik ekranda klavye kendiliğinden açılmasın: odak WhatsApp düğmesine
      const fare = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
      pencere.querySelector(fare ? "#cbInput" : "#cbWa").focus();
    } else {
      pencere.classList.add("kapali");
      setTimeout(() => { if (!acik) pencere.hidden = true; }, 220);
      if (pencere.contains(document.activeElement)) btn.focus();
    }
  }

  function botMesaj(html) {
    const d = document.createElement("div");
    d.className = "cb-mesaj bot"; d.innerHTML = html;
    akis.appendChild(d); kaydir();
  }
  function benMesaj(txt) {
    const d = document.createElement("div");
    d.className = "cb-mesaj ben"; d.textContent = txt;
    akis.appendChild(d); kaydir();
  }
  function yaziyor() {
    const d = document.createElement("div");
    d.className = "cb-mesaj bot"; d.innerHTML = `<div class="cb-yaziyor"><i></i><i></i><i></i></div>`;
    akis.appendChild(d); kaydir(); return d;
  }
  function kaydir() { akis.scrollTop = akis.scrollHeight; }

  function seceneklerYaz(list) {
    // önceki seçenek grubunu (artık geçmiş) kaldır
    const eski = akis.querySelector(".cb-secenekler");
    if (eski) eski.remove();
    const kutu = document.createElement("div");
    kutu.className = "cb-secenekler";
    list.forEach(s => {
      const b = document.createElement("button");
      b.textContent = s.e;
      b.addEventListener("click", () => {
        benMesaj(s.e.replace(/^[^\wÇĞİÖŞÜçğıöşü]+/, "").trim());
        kutu.remove();
        if (s.url) {
          const u = typeof s.url === "function" ? s.url() : s.url, dis = u.startsWith("http");
          // site içi bağlantı bulunduğumuz sayfanın bir bölümü olabilir (iletişimdeki keşif formu); pencere önünü kapatmasın
          if (!dis) ac(false);
          window.open(u, dis ? "_blank" : "_self");
        }
        else if (s.git) goster(s.git);
      });
      kutu.appendChild(b);
    });
    akis.appendChild(kutu);
    kaydir();
  }

  function goster(nodeKey) {
    const n = NODES[nodeKey] || NODES.ana;
    const t = yaziyor();
    setTimeout(() => {
      t.remove();
      const mesaj = n.mesajFn ? n.mesajFn() : n.mesaj;
      (Array.isArray(mesaj) ? mesaj : [mesaj]).filter(Boolean).forEach(botMesaj);
      const sec = n.seceneklerFn ? n.seceneklerFn() : (n.secenekler || []);
      seceneklerYaz(sec.map(s => ({ e: s.e, git: s.git, url: s.url })));
    }, 380);
  }

  function cevapla(metin) {
    // ileride yapay zekâ
    if (CFG.chatbotAI && CFG.chatbotAI.aktif && CFG.chatbotAI.endpoint) return aiCevap(metin);
    const t = yaziyor();
    setTimeout(() => {
      t.remove();
      const hedef = eslesme(metin);
      if (hedef) { goster(hedef); return; }
      botMesaj("Bunu tam anlayamadım 🤔 Aşağıdakilerden biriyle devam edebilir ya da WhatsApp'tan bize yazabilirsiniz.");
      seceneklerYaz([
        { e: "📐 Nasıl ölçü alınır?", git: "olcu" },
        { e: "🪟 Perde", git: "perde" }, { e: "🧶 Halı", git: "hali" },
        { e: "🛏️ Ev tekstili", git: "tekstil" }, { e: "🍽️ Züccaciye", git: "zuccaciye" },
        { e: "📞 İletişim", git: "iletisim" },
        { e: "WhatsApp'a yaz", url: () => A.wa("Merhaba, bir sorum var:") }
      ]);
    }, 420);
  }

  function aiCevap(metin) {
    const t = yaziyor();
    fetch(CFG.chatbotAI.endpoint, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mesaj: metin })
    }).then(r => r.json()).then(d => {
      t.remove(); botMesaj(esc(d.yanit || "…"));
    }).catch(() => { t.remove(); cevaplaKuralli(metin); });
  }
  function cevaplaKuralli(metin) { const h = eslesme(metin); if (h) goster(h); else goster("ana"); }

  A.yardimKonusu = eslesme;   // testler sorunun hangi konuya gittiğini buradan sorar
  A.chatbotBaslat = function () { if (!document.querySelector(".cb-ac")) mount(); };
})();
