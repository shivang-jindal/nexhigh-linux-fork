// tools/serve.js — tiny static server for the ISO boot test
const http = require("http"), fs = require("fs"), path = require("path");
const port = parseInt(process.argv[2] || "7791");
http.createServer((req, res) => {
  const f = path.join(process.cwd(), decodeURIComponent(req.url.split("?")[0]).replace(/^\/..\//, ""));
  fs.readFile(f, (e, d) => {
    if (e){ res.writeHead(404); res.end("nf"); return; }
    res.writeHead(200); res.end(d);
  });
}).listen(port, () => console.log("serving on", port));
