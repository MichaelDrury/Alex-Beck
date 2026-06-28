// Zero-dependency static server for the one-pager.
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".json": "application/json",
  ".ico": "image/x-icon",
};

http
  .createServer((req, res) => {
    const q = req.url.split("?")[1];
    let urlPath = decodeURIComponent(req.url.split("?")[0]);
    if (urlPath === "/") urlPath = "/index.html";
    // directory-style route without trailing slash -> redirect so RELATIVE urls
    // (../spotlight.css, ../../favicon.svg, ../thank-you) resolve from the directory
    if (!path.extname(urlPath) && !urlPath.endsWith("/")) {
      res.writeHead(301, { Location: urlPath + "/" + (q ? "?" + q : "") }).end();
      return;
    }
    let filePath = path.join(ROOT, path.normalize(urlPath));
    if (!filePath.startsWith(ROOT)) {
      res.writeHead(403).end("Forbidden");
      return;
    }
    // directory route -> index.html inside
    if (urlPath.endsWith("/")) filePath = path.join(filePath, "index.html");
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { "Content-Type": "text/html" }).end("<h1>404</h1>");
        return;
      }
      res.writeHead(200, { "Content-Type": TYPES[path.extname(filePath)] || "application/octet-stream" });
      res.end(data);
    });
  })
  .listen(PORT, () => {
    console.log(`\n  Alex Beck pitch page running:\n  ➜  http://localhost:${PORT}\n`);
  });
