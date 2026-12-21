export default [
  { name: "görünüm çubuğu zebra'da gizli", url: "http://localhost:8090/urun.html?id=perde--zebra--klasik-zebra",
    expr: `return { ok: document.querySelectorAll("#sahneArac .cip").length === 0 };` },
  { name: "koyu tema: altın buton yazısı okunur", url: "http://localhost:8090/index.html", dark: true,
    expr: `return { renk: getComputedStyle(document.querySelector("a.btn:not(.hayalet):not(.wa)")).color };` }
];
