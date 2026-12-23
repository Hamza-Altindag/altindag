/* Ana sayfa: sayaçlar ve üst bölümün düğmeleri */
(function () {
  "use strict";
  const A = window.ALTINDAG;
  const el = (id) => document.getElementById(id);

  // sayaç katalogdan hesaplanır; model eklenip çıkarılınca kendiliğinden doğru kalır
  el("sayKategori").textContent = A.kategoriler.length;
  el("sayTur").textContent = A.kategoriler.reduce((t, k) => t + k.turler.length, 0);
  el("sayModel").textContent = A.urunler.length;

  el("heroWa").href = A.wa("Merhaba, web sitenizden yazıyorum; Altındağ ürünleri hakkında bilgi almak istiyorum.");

  // keşif hizmeti kapalıysa ikinci düğme Hakkımızda'ya döner
  if (!A.kesifVar()) {
    el("heroKesif").href = "hakkimizda.html";
    el("heroKesif").textContent = "Hakkımızda";
  }
})();
