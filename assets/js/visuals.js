/* ============================================================================
   ALTINDAĞ — GÖRSEL ÜRETECİ (SVG)
   ----------------------------------------------------------------------------
   Her ürün ve her renk için, koda gömülü SVG ile gerçekçi bir "vitrin görseli"
   üretir. Renk değişince görsel gerçekten değişir (dolgu + türetilen gölgeler).
   İleride bir modele `foto: [...]` eklenirse otomatik olarak fotoğraf kullanılır.
   ========================================================================== */
(function () {
  "use strict";

  /* --- renk yardımcıları ------------------------------------------------ */
  function hx(h) {
    h = (h || "#cccccc").replace("#", "");
    if (h.length === 3) h = h.split("").map(x => x + x).join("");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
  function toHex(r, g, b) { return "#" + [r, g, b].map(v => clamp(v).toString(16).padStart(2, "0")).join(""); }
  function shade(h, amt) { // amt: -1..1  (negatif = koyu, pozitif = açık)
    const [r, g, b] = hx(h); const t = amt < 0 ? 0 : 255; const p = Math.abs(amt);
    return toHex(r + (t - r) * p, g + (t - g) * p, b + (t - b) * p);
  }
  function lum(h) { const [r, g, b] = hx(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
  function rgba(h, a) { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; }
  const uid = (() => { let n = 0; return () => "av" + (++n) + Math.random().toString(36).slice(2, 6); })();

  /* --- ortak sarmalayıcı ---------------------------------------------- */
  function wrap(inner, defs, vb) {
    const s = uid();
    inner = String(inner).replace(/url\(#avShine\)/g, `url(#${s})`);
    defs = String(defs || "").replace(/id="avShine"/g, `id="${s}"`);
    return `<svg class="av" viewBox="${vb || "0 0 480 360"}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img">
<defs>${defs}</defs>${inner}
<rect class="av-shine" x="-200" y="0" width="140" height="360" fill="url(#${s})" opacity="0"/>
</svg>`;
  }
  const shineDef = `<linearGradient id="avShine" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;

  /* --- PERDE: dökümlü kumaş (fold'lar) -------------------------------- */
  function drape(hex, o) {
    o = o || {};
    const n = o.folds || 9, W = 480, H = 360;
    const top = o.top || 0, bot = o.bot || H;
    const g = uid(), sh = uid();
    const dark = shade(hex, -0.34), light = shade(hex, lum(hex) > 0.6 ? -0.05 : 0.28);
    const sheer = o.sheer ? 0.82 : 1;
    let bands = "";
    const bw = W / n;
    for (let i = 0; i < n; i++) {
      const x = i * bw;
      const cx = x + bw / 2;
      bands += `<path d="M${x} ${top} L${x + bw} ${top} L${x + bw} ${bot}
        Q ${cx + bw * 0.28} ${bot + 14} ${cx} ${bot + 6}
        Q ${cx - bw * 0.28} ${bot - 4} ${x} ${bot} Z" fill="url(#${g})" opacity="${sheer}"/>
        <rect x="${x}" y="${top}" width="${bw * 0.5}" height="${bot - top}" fill="${dark}" opacity="${0.16 + (i % 2) * 0.08}"/>
        <rect x="${x + bw * 0.5}" y="${top}" width="${bw * 0.5}" height="${bot - top}" fill="${light}" opacity="0.14"/>`;
    }
    const defs = `${shineDef}
<linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="${dark}"/><stop offset="0.28" stop-color="${hex}"/>
<stop offset="0.5" stop-color="${light}"/><stop offset="0.72" stop-color="${hex}"/>
<stop offset="1" stop-color="${dark}"/></linearGradient>
<linearGradient id="${sh}" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${rgba('#000', 0.18)}"/><stop offset="0.12" stop-color="${rgba('#000', 0)}"/>
<stop offset="0.9" stop-color="${rgba('#000', 0)}"/><stop offset="1" stop-color="${rgba('#000', 0.14)}"/></linearGradient>`;
    let inner = `<rect x="0" y="0" width="${W}" height="${H}" fill="${o.wall || '#efe9df'}"/>`;
    if (o.window) inner += windowSceneBg();
    inner += `<g>${bands}</g><rect x="0" y="${top}" width="${W}" height="${bot - top}" fill="url(#${sh})"/>`;
    if (o.valance) inner += `<rect x="0" y="${top}" width="${W}" height="26" fill="${dark}"/><rect x="0" y="${top}" width="${W}" height="26" fill="url(#${g})" opacity="0.5"/>`;
    return wrap(inner, defs, `0 0 ${W} ${H}`);
  }

  function windowSceneBg() {
    return `<rect x="120" y="60" width="240" height="230" fill="#bcd6e8"/>
<rect x="120" y="60" width="240" height="230" fill="url(#avShine)" opacity="0.15"/>
<circle cx="300" cy="110" r="26" fill="#fdf6e3" opacity="0.9"/>
<rect x="116" y="56" width="248" height="238" fill="none" stroke="#f4f0e8" stroke-width="10"/>
<line x1="240" y1="60" x2="240" y2="290" stroke="#f4f0e8" stroke-width="8"/>
<line x1="120" y1="175" x2="360" y2="175" stroke="#f4f0e8" stroke-width="8"/>`;
  }

  /* --- ZEBRA -------------------------------------------------------- */
  function zebra(hex, o) {
    o = o || {};
    const W = 480, H = 360, g = uid();
    const dark = shade(hex, -0.3), pale = shade(hex, 0.55);
    let rows = "";
    const rh = 26;
    for (let y = 8; y < H; y += rh) {
      rows += `<rect x="40" y="${y}" width="400" height="${rh * 0.55}" fill="${hex}" opacity="0.96"/>
<rect x="40" y="${y + rh * 0.55}" width="400" height="${rh * 0.45}" fill="${pale}" opacity="0.4"/>`;
    }
    const defs = `${shineDef}<linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="${dark}"/><stop offset="0.5" stop-color="${hex}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`;
    const inner = `<rect width="${W}" height="${H}" fill="${o.wall || '#efe9df'}"/>${windowSceneBg()}
<rect x="40" y="0" width="400" height="${H}" fill="${pale}" opacity="0.25"/>
<g>${rows}</g><rect x="40" y="0" width="400" height="${H}" fill="url(#${g})" opacity="0.22"/>
<rect x="30" y="0" width="420" height="16" fill="${dark}"/>
<rect x="232" y="16" width="16" height="${H - 16}" fill="${dark}" opacity="0.55"/>`;
    return wrap(inner, defs, `0 0 ${W} ${H}`);
  }

  /* --- STOR -------------------------------------------------------- */
  function stor(hex, o) {
    o = o || {}; const W = 480, H = 360, g = uid();
    const dark = shade(hex, -0.28), light = shade(hex, 0.22);
    let lines = "";
    for (let y = 40; y < 300; y += 15) lines += `<line x1="70" y1="${y}" x2="410" y2="${y}" stroke="${dark}" stroke-width="1" opacity="0.18"/>`;
    const defs = `${shineDef}<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${light}"/><stop offset="0.5" stop-color="${hex}"/><stop offset="1" stop-color="${shade(hex,-0.12)}"/></linearGradient>`;
    const inner = `<rect width="${W}" height="${H}" fill="${o.wall || '#efe9df'}"/>${windowSceneBg()}
<rect x="66" y="24" width="348" height="286" fill="url(#${g})"/>
<g>${lines}</g>
<rect x="60" y="16" width="360" height="18" rx="3" fill="${dark}"/>
<rect x="66" y="300" width="348" height="12" rx="2" fill="${shade(hex,-0.2)}"/>
<line x1="240" y1="34" x2="240" y2="360" stroke="${rgba('#fff',0.25)}" stroke-width="6"/>`;
    return wrap(inner, defs, `0 0 ${W} ${H}`);
  }

  /* --- CAM BALKON / PLİSE ---------------------------------------- */
  function plise(hex, o) {
    o = o || {}; const W = 480, H = 360, g = uid();
    const dark = shade(hex, -0.32), light = shade(hex, 0.3);
    let zig = "";
    const step = 22;
    for (let x = 40; x < 440; x += step) {
      zig += `<polygon points="${x},20 ${x + step / 2},20 ${x + step / 2},330 ${x},330" fill="${light}" opacity="0.9"/>
<polygon points="${x + step / 2},20 ${x + step},20 ${x + step},330 ${x + step / 2},330" fill="${dark}" opacity="0.85"/>`;
    }
    const defs = `${shineDef}<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${rgba('#fff',0.3)}"/><stop offset="0.5" stop-color="${rgba('#fff',0)}"/><stop offset="1" stop-color="${rgba('#000',0.12)}"/></linearGradient>`;
    const inner = `<rect width="${W}" height="${H}" fill="${o.wall || '#e9eef0'}"/>
<rect x="30" y="12" width="420" height="14" rx="3" fill="${shade(hex,-0.4)}"/>
<g>${zig}</g>
<rect x="40" y="20" width="400" height="310" fill="url(#${g})"/>
<rect x="30" y="330" width="420" height="12" rx="3" fill="${shade(hex,-0.4)}"/>`;
    return wrap(inner, defs, `0 0 ${W} ${H}`);
  }

  /* --- RUSTİK (boru + halka + kumaş) ---------------------------- */
  function rustik(hex, o) {
    o = o || {}; const W = 480, H = 360;
    const metal = hex, md = shade(hex, -0.3), ml = shade(hex, 0.4);
    const g = uid();
    let rings = "";
    for (let x = 60; x < 430; x += 34) rings += `<circle cx="${x}" cy="52" r="12" fill="none" stroke="${md}" stroke-width="6"/><circle cx="${x}" cy="52" r="12" fill="none" stroke="${ml}" stroke-width="2"/>`;
    const fabric = drapePanels(shade(hex, lum(hex) > 0.5 ? -0.15 : 0.35), 70);
    const defs = `${shineDef}<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ml}"/><stop offset="0.5" stop-color="${metal}"/><stop offset="1" stop-color="${md}"/></linearGradient>`;
    const inner = `<rect width="${W}" height="${H}" fill="${o.wall || '#efe9df'}"/>${windowSceneBg()}
${fabric}
<rect x="24" y="44" width="432" height="16" rx="8" fill="url(#${g})"/>
<circle cx="24" cy="52" r="13" fill="url(#${g})"/><circle cx="456" cy="52" r="13" fill="url(#${g})"/>
<g>${rings}</g>`;
    return wrap(inner, defs, `0 0 ${W} ${H}`);
  }
  function drapePanels(hex, top) {
    const dark = shade(hex, -0.3), light = shade(hex, 0.24), g = uid();
    let s = `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dark}"/><stop offset="0.5" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>`;
    for (let i = 0; i < 5; i++) {
      const x = 20 + i * 20;
      s += `<path d="M${x} ${top} C ${x + 30} ${top + 120}, ${x - 10} ${top + 220}, ${x + 24} 360 L ${x + 70} 360 C ${x + 40} ${top + 200}, ${x + 80} ${top + 90}, ${x + 60} ${top} Z" fill="url(#${g})" opacity="0.92"/>`;
    }
    for (let i = 0; i < 5; i++) {
      const x = 460 - i * 20;
      s += `<path d="M${x} ${top} C ${x - 30} ${top + 120}, ${x + 10} ${top + 220}, ${x - 24} 360 L ${x - 70} 360 C ${x - 40} ${top + 200}, ${x - 80} ${top + 90}, ${x - 60} ${top} Z" fill="url(#${g})" opacity="0.92"/>`;
    }
    return s;
  }

  /* --- HALI ------------------------------------------------------ */
  function hali(hex, o) {
    o = o || {}; const W = 480, H = 360;
    const kind = o.kind || "orta";
    const base = hex;
    const border = shade(base, lum(base) > 0.55 ? -0.4 : 0.35);
    const motif = shade(base, lum(base) > 0.55 ? -0.22 : 0.5);
    const motif2 = shade(base, lum(base) > 0.55 ? -0.1 : 0.28);
    const gv = uid();
    // zemin: paletten bağımsız orta-ton ahşap/taupe — açık halılar bile ayrışsın
    const floor = o.scene ? "#c8ad82" : "#b3a184";
    let rug = "";
    const rx = 60, ry = 34, rw = 360, rh = 292;

    let field = `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="6" fill="${base}"/>
<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="6" fill="url(#${gv})" opacity="0.5"/>`;
    // hav dokusu
    let hav = "";
    for (let i = 0; i < 60; i++) {
      const x = rx + Math.random() * rw, y = ry + Math.random() * rh;
      hav += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(Math.random() * 1.6 + 0.4).toFixed(1)}" fill="${Math.random() > 0.5 ? motif2 : border}" opacity="0.12"/>`;
    }

    if (kind === "duz") {
      field += `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="6" fill="url(#${gv})"/>`;
    } else if (kind === "yumusak") {
      field += `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="6" fill="url(#${gv})"/>`;
      for (let y = ry + 20; y < ry + rh; y += 26) field += `<rect x="${rx}" y="${y}" width="${rw}" height="12" fill="${motif2}" opacity="0.10"/>`;
      // saçak
      for (let x = rx; x < rx + rw; x += 7) field += `<line x1="${x}" y1="${ry}" x2="${x}" y2="${ry - 12}" stroke="${motif}" stroke-width="2" opacity="0.5"/><line x1="${x}" y1="${ry + rh}" x2="${x}" y2="${ry + rh + 12}" stroke="${motif}" stroke-width="2" opacity="0.5"/>`;
    } else {
      // klasik / orta: bordür + köşe + göbek
      field += `<rect x="${rx + 14}" y="${ry + 14}" width="${rw - 28}" height="${rh - 28}" fill="none" stroke="${border}" stroke-width="10"/>
<rect x="${rx + 30}" y="${ry + 30}" width="${rw - 60}" height="${rh - 60}" fill="none" stroke="${motif}" stroke-width="3"/>
<ellipse cx="${rx + rw / 2}" cy="${ry + rh / 2}" rx="70" ry="86" fill="${motif}" opacity="0.55"/>
<ellipse cx="${rx + rw / 2}" cy="${ry + rh / 2}" rx="44" ry="58" fill="${base}"/>
<ellipse cx="${rx + rw / 2}" cy="${ry + rh / 2}" rx="44" ry="58" fill="none" stroke="${motif2}" stroke-width="3"/>
<path d="M${rx + rw / 2} ${ry + rh / 2 - 74} l10 20 -10 14 -10 -14 z" fill="${motif2}"/>
<path d="M${rx + rw / 2} ${ry + rh / 2 + 74} l10 -20 -10 -14 -10 14 z" fill="${motif2}"/>`;
      // köşe motifleri
      [[rx + 34, ry + 34], [rx + rw - 34, ry + 34], [rx + 34, ry + rh - 34], [rx + rw - 34, ry + rh - 34]].forEach(([cx, cy]) =>
        field += `<circle cx="${cx}" cy="${cy}" r="12" fill="${motif}" opacity="0.6"/>`);
    }
    field += hav;
    // dış çerçeve — zeminden ayrışsın
    field += `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="6" fill="none" stroke="${shade(base, lum(base) > 0.5 ? -0.5 : 0.4)}" stroke-width="2" opacity="0.5"/>`;
    const fsh = gv + "s";
    const defs = `${shineDef}
<radialGradient id="${gv}" cx="0.5" cy="0.42" r="0.75">
<stop offset="0" stop-color="${shade(base, 0.14)}"/><stop offset="1" stop-color="${shade(base, -0.14)}"/></radialGradient>
<filter id="${fsh}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000" flood-opacity="0.22"/></filter>`;

    if (o.scene) {
      // perspektif zemin
      rug = `<rect width="${W}" height="${H}" fill="#e7ddca"/>
<polygon points="0,150 480,150 480,360 0,360" fill="${floor}"/>
<polygon points="0,150 480,150 480,120 0,120" fill="#d8cbb0"/>
<rect x="30" y="60" width="80" height="120" fill="#c9bda3" opacity="0.5"/>
<g transform="translate(240 300) scale(1 0.62) rotate(0) translate(-240 -190)" filter="url(#${fsh})">${field}</g>
<ellipse cx="410" cy="150" rx="26" ry="40" fill="#6f7355" opacity="0.55"/>`;
    } else {
      rug = `<rect width="${W}" height="${H}" fill="${floor}"/><g filter="url(#${fsh})">${field}</g>`;
    }
    return wrap(rug, defs, `0 0 ${W} ${H}`);
  }

  /* --- ZÜCCACİYE nesneleri ------------------------------------- */
  function obj(kind, hex, o) {
    o = o || {}; const W = 480, H = 360, g = uid(), objsh = g + "s";
    const dark = shade(hex, -0.32), light = shade(hex, 0.4), metalRim = shade(hex, 0.1);
    const defs = `${shineDef}
<linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${dark}"/><stop offset="0.4" stop-color="${hex}"/><stop offset="0.6" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
<radialGradient id="${g}r" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></radialGradient>
<filter id="${objsh}" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="12" stdDeviation="9" flood-color="#000" flood-opacity="0.2"/></filter>`;
    let shape = "";
    const bg = o.bg || "linear";
    let body = `<rect width="${W}" height="${H}" fill="#f1ece2"/><ellipse cx="240" cy="316" rx="150" ry="20" fill="#000" opacity="0.10"/>`;

    if (kind === "caydanlik") {
      shape = `<g filter="url(#${objsh})">
<path d="M150 250 q90 40 180 0 l-14 -90 q-76 26 -152 0 z" fill="url(#${g})"/>
<ellipse cx="240" cy="160" rx="78" ry="20" fill="${metalRim}"/>
<path d="M162 158 q78 -34 156 0 l-8 44 q-70 -26 -140 0 z" fill="url(#${g})"/>
<path d="M215 120 q25 -22 50 0 l-4 16 q-21 -14 -42 0 z" fill="${light}"/>
<path d="M318 175 q46 4 40 46 q-4 26 -30 30 l-4 -14 q16 -4 18 -20 q3 -24 -28 -28 z" fill="${dark}"/>
<path d="M150 210 q-40 -6 -40 24" stroke="${dark}" stroke-width="10" fill="none" stroke-linecap="round"/>
<circle cx="240" cy="112" r="9" fill="${metalRim}"/></g>`;
    } else if (kind === "bardak") {
      shape = `<g filter="url(#${objsh})">
${[150, 240, 330].map((cx, i) => `<path d="M${cx - 34} ${140 + i * 0} q0 0 6 150 q28 12 56 0 q6 -150 6 -150 q-34 14 -74 0 z" fill="url(#${g})" opacity="0.92"/>
<ellipse cx="${cx}" cy="140" rx="34" ry="9" fill="${light}"/>
<rect x="${cx - 20}" y="170" width="8" height="90" fill="#fff" opacity="0.35"/>`).join("")}
</g>`;
    } else if (kind === "fincan") {
      shape = `<g filter="url(#${objsh})">
<ellipse cx="230" cy="288" rx="120" ry="20" fill="url(#${g})"/>
<ellipse cx="230" cy="280" rx="120" ry="18" fill="${light}"/>
<path d="M170 180 q0 84 60 92 q60 -8 60 -92 q-60 20 -120 0 z" fill="url(#${g})"/>
<ellipse cx="230" cy="180" rx="60" ry="15" fill="${dark}"/>
<ellipse cx="230" cy="180" rx="46" ry="11" fill="#3a2a1e"/>
<path d="M290 196 q40 0 40 34 q0 30 -36 32 l-2 -14 q22 -2 22 -18 q0 -20 -26 -20 z" fill="${dark}"/></g>`;
    } else if (kind === "bicak") {
      shape = `<g filter="url(#${objsh})">
<rect x="150" y="120" width="180" height="150" rx="14" fill="url(#${g}r)"/>
${[0, 1, 2, 3].map(i => `<rect x="${170 + i * 40}" y="96" width="10" height="150" rx="4" fill="${dark}"/>
<path d="M${170 + i * 40} 96 l10 0 l-2 -46 q-3 -8 -6 0 z" fill="${light}"/>`).join("")}
<rect x="150" y="250" width="180" height="12" fill="${dark}" opacity="0.5"/></g>`;
    } else { // tencere-tava
      shape = `<g filter="url(#${objsh})">
<path d="M140 170 q100 26 200 0 l-12 118 q-88 24 -176 0 z" fill="url(#${g})"/>
<ellipse cx="240" cy="170" rx="100" ry="22" fill="${dark}"/>
<ellipse cx="240" cy="166" rx="100" ry="20" fill="url(#${g})"/>
<ellipse cx="240" cy="152" rx="80" ry="14" fill="${metalRim}" opacity="0.5"/>
<circle cx="240" cy="140" r="10" fill="${dark}"/>
<rect x="96" y="196" width="52" height="14" rx="7" fill="${dark}"/>
<rect x="332" y="196" width="52" height="14" rx="7" fill="${dark}"/></g>`;
    }
    return wrap(body + shape, defs, `0 0 ${W} ${H}`);
  }

  /* --- EV TEKSTİLİ: katlı kumaş / havlu yığını ---------------- */
  function tekstil(kind, hex, o) {
    o = o || {}; const W = 480, H = 360, g = uid(), tsh = g + "s";
    const dark = shade(hex, -0.26), light = shade(hex, 0.26), edge = shade(hex, -0.4);
    const defs = `${shineDef}
<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="0.5" stop-color="${hex}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
<filter id="${tsh}" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="8" flood-color="#000" flood-opacity="0.18"/></filter>`;
    let s = `<rect width="${W}" height="${H}" fill="#f1ece2"/><ellipse cx="240" cy="312" rx="170" ry="20" fill="#000" opacity="0.10"/>`;

    if (kind === "havlu" || kind === "bornoz") {
      s += `<g filter="url(#${tsh})">`;
      const heights = [96, 74, 54];
      let y = 250;
      heights.forEach((hh, i) => {
        s += `<rect x="${110 + i * 6}" y="${y - hh}" width="${260 - i * 12}" height="${hh}" rx="10" fill="url(#${g})"/>
<rect x="${110 + i * 6}" y="${y - hh + hh * 0.62}" width="${260 - i * 12}" height="8" fill="${edge}" opacity="0.5"/>
<path d="M${110 + i * 6} ${y - hh + 14} q-16 ${hh / 2 - 14} 0 ${hh - 28}" stroke="${light}" stroke-width="4" fill="none" opacity="0.7"/>`;
        y -= hh + 6;
      });
      s += `</g>`;
    } else if (kind === "nevresim" || kind === "yorgan" || kind === "battaniye") {
      // yatak köşesi
      s += `<g filter="url(#${tsh})">
<path d="M60 250 L420 250 L420 150 Q240 110 60 150 Z" fill="url(#${g})"/>
<path d="M60 150 Q240 110 420 150 L420 176 Q240 138 60 176 Z" fill="${light}" opacity="0.8"/>
<path d="M120 250 L120 170" stroke="${dark}" stroke-width="6" opacity="0.3"/>
<path d="M200 250 L206 168" stroke="${dark}" stroke-width="6" opacity="0.25"/>
<path d="M300 250 L292 172" stroke="${dark}" stroke-width="6" opacity="0.25"/>
<rect x="60" y="250" width="360" height="46" fill="${dark}"/>
<ellipse cx="360" cy="150" rx="86" ry="40" fill="url(#${g})"/>
<ellipse cx="360" cy="144" rx="86" ry="34" fill="${light}" opacity="0.7"/></g>`;
    } else {
      // örtü / yolluk: katlı büyük kumaş
      s += `<g filter="url(#${tsh})">
<path d="M80 130 L400 130 L400 270 L80 270 Z" fill="url(#${g})"/>
<path d="M80 130 L400 130 L360 100 L120 100 Z" fill="${light}"/>
<path d="M400 130 L400 270 L440 240 L440 100 L360 100 Z" fill="${dark}"/>`;
      for (let x = 110; x < 400; x += 40) s += `<line x1="${x}" y1="130" x2="${x}" y2="270" stroke="${edge}" stroke-width="2" opacity="0.2"/>`;
      if (kind === "yolluk") for (let y = 150; y < 270; y += 22) s += `<rect x="90" y="${y}" width="300" height="8" fill="${edge}" opacity="0.25"/>`;
      s += `</g>`;
    }
    return wrap(s, defs, `0 0 ${W} ${H}`);
  }

  /* --- ANA GİRİŞ NOKTASI --------------------------------------- */
  function urunGorsel(urun, hex, opts) {
    opts = opts || {};
    hex = hex || (urun.renkler && urun.renkler[0] && urun.renkler[0].hex) || "#cccccc";
    if (urun.foto && urun.foto.length) {
      const i = Math.min(opts.renkIndex || 0, urun.foto.length - 1);
      return `<img class="av-img" src="${urun.foto[i]}" alt="${urun.ad}" loading="lazy">`;
    }
    const k = urun.gorsel;
    const pencere = opts.scene !== false; // oda görünümü açık (varsayılan)
    switch (k) {
      case "tul": return drape(hex, { sheer: true, folds: 11, wall: pencere ? "#efe9df" : "#f4efe6", window: pencere });
      case "guneslik": return drape(hex, { sheer: true, folds: 9, valance: true, window: pencere });
      case "fon": return drape(hex, { sheer: false, folds: 7, valance: true, window: pencere });
      case "zebra": return zebra(hex, {});
      case "stor": return stor(hex, {});
      case "cambalkon": return plise(hex, {});
      case "rustik": return rustik(hex, {});
      case "hali-duz": return hali(hex, { kind: "duz", scene: opts.scene });
      case "hali-orta": return hali(hex, { kind: "orta", scene: opts.scene });
      case "hali-yumusak": return hali(hex, { kind: "yumusak", scene: opts.scene });
      case "caydanlik": return obj("caydanlik", hex, {});
      case "bardak": return obj("bardak", hex, {});
      case "fincan": return obj("fincan", hex, {});
      case "bicak": return obj("bicak", hex, {});
      case "tencere": return obj("tencere-tava", hex, {});
      case "havlu": return tekstil("havlu", hex, {});
      case "bornoz": return tekstil("bornoz", hex, {});
      case "ortu": return tekstil("ortu", hex, {});
      case "yolluk": return tekstil("yolluk", hex, {});
      case "nevresim": return tekstil("nevresim", hex, {});
      case "battaniye": return tekstil("battaniye", hex, {});
      case "yorgan": return tekstil("yorgan", hex, {});
      default: return drape(hex, {});
    }
  }

  /* Oda / sahne simülasyonu (perde + halı; diğerleri stüdyo) */
  function sahne(urun, hex, opts) {
    opts = opts || {};
    if (urun.kategori === "hali") return urunGorsel(urun, hex, { scene: true });
    if (urun.kategori === "perde") return urunGorsel(urun, hex, opts); // zaten pencere sahnesi içeriyor
    return urunGorsel(urun, hex, opts);
  }

  window.ALTINDAG = window.ALTINDAG || {};
  window.ALTINDAG.visual = { urun: urunGorsel, sahne, shade, lum };
})();
