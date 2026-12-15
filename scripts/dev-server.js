// tools/dev-server.js — tiny dependency-free static server for local testing
// usage: node tools/dev-server.js [port]   (default 3210, serves the project root)
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "app");
const PORT = Number(process.argv[2] || 3210);
const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg",
  ".wasm": "application/wasm", ".bin": "application/octet-stream",
  ".img": "application/octet-stream", ".json": "application/json",
  ".txt": "text/plain; charset=utf-8", ".gz": "application/gzip", ".iso": "application/octet-stream",
  ".svg": "image/svg+xml", ".md": "text/plain; charset=utf-8", ".asm": "text/plain; charset=utf-8",
};

http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end("forbidden"); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end("not found: " + p); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store, must-revalidate" });
    res.end(data);
  });
}).listen(PORT, () => console.log(`dev server on http://localhost:${PORT} serving ${ROOT}`));
