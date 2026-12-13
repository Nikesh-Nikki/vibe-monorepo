// Zero-dependency UI server: serves ./public and proxies /api/* to the backend.
const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const BACKEND = new URL(process.env.BACKEND_URL || "http://127.0.0.1:8000");
const PUBLIC = path.join(__dirname, "public");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };

http
  .createServer((req, res) => {
    if (req.url.startsWith("/api/")) {
      const isHttps = BACKEND.protocol === "https:";
      const proxy = (isHttps ? https : http).request(
        {
          host: BACKEND.hostname,
          port: BACKEND.port || (isHttps ? 443 : 80),
          // The bound URL is a "base"; keep any path it carries, then append the request path.
          path: BACKEND.pathname.replace(/\/$/, "") + req.url,
          method: req.method,
          // Host must match the backend, otherwise TLS/SNI routing on Vercel etc. fails.
          headers: { ...req.headers, host: BACKEND.host },
        },
        (up) => {
          res.writeHead(up.statusCode, up.headers);
          up.pipe(res);
        }
      );
      proxy.on("error", () => {
        res.writeHead(502, { "content-type": "application/json" });
        res.end(JSON.stringify({ detail: "Backend unreachable" }));
      });
      return req.pipe(proxy);
    }
    const rel = req.url === "/" ? "index.html" : path.normalize(req.url.split("?")[0]).replace(/^(\.\.[/\\])+/, "");
    const file = path.join(PUBLIC, rel);
    if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); return res.end("Not found"); }
      res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
      res.end(data);
    });
  })
  .listen(PORT, () => console.log(`UI on http://localhost:${PORT} -> backend ${BACKEND.origin}`));
