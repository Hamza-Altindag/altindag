export default [
  { name: "görünüm çubuğu zebra'da gizli", url: "http://localhost:8090/urun.html?id=perde--zebra--klasik-zebra",
    expr: `return { ok: document.querySelectorAll("#sahneArac .cip").length === 0 };` },
  { name: "koyu tema: altın buton yazısı okunur", url: "http://localhost:8090/index.html", koyu: true,
    expr: `const s = getComputedStyle(document.querySelector("a.btn:not(.hayalet):not(.wa)"));
      return { ok: matchMedia("(prefers-color-scheme: dark)").matches && s.color === "rgb(28, 26, 23)" && s.backgroundColor === "rgb(216, 171, 92)", yazi: s.color, zemin: s.backgroundColor };` }
];
