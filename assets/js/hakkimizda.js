/* Hakkımızda: kuruluş yılı config.js'te yazılıysa hikâyenin başına eklenir */
(function () {
  "use strict";
  const yil = window.ALTINDAG_CONFIG.kurulusYili;
  if (yil) document.getElementById("hikaye").insertAdjacentText("afterbegin", yil + " yılında ");
})();
