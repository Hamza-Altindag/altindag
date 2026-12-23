// Yerel deneme sunucusu: bağımlılık yok.
//
//   node araclar/sunucu.mjs [port]         → yalnız bu bilgisayardan açılır
//   node araclar/sunucu.mjs [port] --ag    → aynı ağdaki telefon ve bilgisayarlardan da açılır
//
// Site statik olduğu için herhangi bir sunucu iş görür; bu dosya testlerin her bilgisayarda
// (ve GitHub Actions'ta) aynı sunucuyla çalışması için var.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, posix } from "node:path";
import { networkInterfaces } from "node:os";
import { fileURLToPath } from "node:url";

const KOK = fileURLToPath(new URL("..", import.meta.url));
const ayarlar = process.argv.slice(2);
const AG = ayarlar.includes("--ag");
const PORT = Number(ayarlar.find(a => /^\d+$/.test(a)) || process.env.PORT || 8080);
const TURLER = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8", ".ico": "image/x-icon"
};

// Yalnız sitenin kendi dosyaları verilir: kökteki sayfalar, assets/ ve urun/.
// Depodaki geri kalan her şey (.git, belgeler, testler, node_modules) dışarıda kalır.
const siteDosyasi = (yol) => /^(assets|urun)\/[^\\]+$/.test(yol) || /^[^/\\]+\.(html|txt|xml)$/.test(yol);

async function cevapla(istek, yanit) {
  try {
    let yol = decodeURIComponent(new URL(istek.url, "http://x").pathname);
    if (yol.endsWith("/")) yol += "index.html";
    yol = posix.normalize(yol).replace(/^\/+/, "");
    if (!siteDosyasi(yol)) throw new Error("site dosyası değil");
    const dosya = join(KOK, yol);
    if (!(await stat(dosya)).isFile()) throw new Error("dosya değil");
    const icerik = await readFile(dosya);
    yanit.writeHead(200, { "Content-Type": TURLER[extname(dosya).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });
    yanit.end(istek.method === "HEAD" ? undefined : icerik);
  } catch {
    // GitHub Pages gibi: bulunamayan adreste 404.html
    const sayfa = await readFile(join(KOK, "404.html")).catch(() => "Bulunamadı");
    yanit.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    yanit.end(sayfa);
  }
}

if (AG) {
  createServer(cevapla).listen(PORT, () => {
    console.log(`http://localhost:${PORT}/`);
    for (const a of Object.values(networkInterfaces()).flat()) {
      if (a.family === "IPv4" && !a.internal) console.log(`http://${a.address}:${PORT}/  (aynı ağdaki cihazlar)`);
    }
  });
} else {
  // "localhost" bilgisayara göre 127.0.0.1 ya da ::1 olur; ikisi de dinlenir, ağ adresi dinlenmez
  createServer(cevapla).listen(PORT, "127.0.0.1", () => console.log(`http://localhost:${PORT}/`));
  createServer(cevapla).on("error", (h) => {
    if (h.code === "EADDRINUSE") throw h;   // IPv6 kapalıysa yalnız 127.0.0.1 yeter
  }).listen(PORT, "::1");
}
