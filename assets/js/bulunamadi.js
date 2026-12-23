/* 404 sayfası. Yalnız bu sayfanın <head> bölümünde, <base> etiketinden sonra yüklenir.
   Sayfası henüz üretilmemiş bir ürün istenirse (yeni eklendi, "npm run sayfalar" çalıştırılmadı)
   404 göstermek yerine ürünü dinamik ürün sayfasında açar.
   Adresten yalnız ürün adı alınır; hedef <base> ile sitenin kökünden çözülür. Adresin başı hedefe
   konursa "//baska-site.com/urun/x.html" ziyaretçiyi başka siteye götürürdü. */
(function () {
  "use strict";
  const m = location.pathname.match(/\/urun\/([a-z0-9-]+)\.html$/);
  if (m) location.replace("urun.html?sayfa=" + m[1]);
})();
