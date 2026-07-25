"use strict";

/**
 * Chhota localhost-only static file server jo Next.js ke `out/` folder ko serve karta hai.
 *
 * Ye zaroori kyun hai (file:// ke bajaye):
 *   - `window.location.href = "/auth"` jaisi redirects file:// par toot jaati hain
 *   - fetch() ko ek real origin chahiye, warna CORS block karta hai
 *   - backend ka CORS already http://localhost:3001 ko allow karta hai
 */

const http = require("http");
const fs = require("fs");
const path = require("path");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".map": "application/json; charset=utf-8",
};

function resolveFile(root, urlPath) {
  // Path traversal guard — root ke bahar kuch bhi serve nahi hona chahiye
  const safePath = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[\\/])+/, "");
  let candidate = path.join(root, safePath);

  if (!candidate.startsWith(root)) return null;

  try {
    const stat = fs.statSync(candidate);
    if (stat.isDirectory()) candidate = path.join(candidate, "index.html");
  } catch {
    // Extension nahi hai to trailingSlash export ka index.html try karo
    if (!path.extname(candidate)) {
      const asDir = path.join(candidate, "index.html");
      if (fs.existsSync(asDir)) return asDir;
      const asHtml = `${candidate}.html`;
      if (fs.existsSync(asHtml)) return asHtml;
    }
    return null;
  }

  return fs.existsSync(candidate) ? candidate : null;
}

/**
 * @param {string} root  Next.js export folder (out/)
 * @param {number} preferredPort
 * @returns {Promise<{port:number, close:() => void}>}
 */
function startStaticServer(root, preferredPort = 3001) {
  if (!fs.existsSync(root)) {
    return Promise.reject(
      new Error(
        `Frontend build nahi mila: ${root}\n` +
          `Pehle chalao:  cd frontend && npm run build`
      )
    );
  }

  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || "/").split("?")[0].split("#")[0];
      let file = resolveFile(root, urlPath);

      // SPA fallback — unknown route par root index.html
      if (!file) file = path.join(root, "index.html");

      if (!fs.existsSync(file)) {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("Not found");
        return;
      }

      res.writeHead(200, {
        "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
        "Cache-Control": "no-cache",
      });
      fs.createReadStream(file).pipe(res);
    });

    let triedFallback = false;

    server.on("error", (err) => {
      if (!triedFallback && (err.code === "EADDRINUSE" || err.code === "EACCES")) {
        triedFallback = true;
        // Koi random free port le lo
        server.listen(0, "127.0.0.1");
        return;
      }
      reject(err);
    });

    server.on("listening", () => {
      resolve({
        port: server.address().port,
        close: () => server.close(),
      });
    });

    server.listen(preferredPort, "127.0.0.1");
  });
}

module.exports = startStaticServer;
