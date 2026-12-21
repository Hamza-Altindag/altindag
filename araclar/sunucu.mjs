// Yerel deneme sunucusu: bağımlılık yok. Kullanım: node araclar/sunucu.mjs [port]
// Site statik olduğu için herhangi bir sunucu iş görür; bu dosya testlerin her bilgisayarda
// (ve GitHub Actions'ta) aynı sunucuyla çalışması için var.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const KOK = fileURLToPath(new URL("..", import.meta.url));
const PORT = Number(process.argv[2] || process.env.PORT || 8080);
const TURLER = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8", ".ico": "image/x-icon"
};

createServer(async (istek, yanit) => {
  try {
    let yol = decodeURIComponent(new URL(istek.url, "http://x").pathname);
    if (yol.endsWith("/")) yol += "index.html";
    const dosya = normalize(join(KOK, yol));
    if (!dosya.startsWith(normalize(KOK)) || dosya.split(sep).includes("node_modules")) throw new Error("izin yok");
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
}).listen(PORT, () => console.log(`http://localhost:${PORT}/`));
