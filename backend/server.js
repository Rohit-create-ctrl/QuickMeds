const http = require("http");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const pool = require("./config/db");
const handleAuthRoutes = require("./routes/authRoutes");
const handleMedicineRoutes = require("./routes/medicineRoutes");
const handleStoreRoutes = require("./routes/storeRoutes");
const handleFavouriteRoutes = require("./routes/favouriteRoutes");
const handleContactRoutes = require("./routes/contactRoutes");

const PORT = Number(process.env.PORT) || 3000;
const FRONTEND_ROOT = path.resolve(__dirname, "..", "frontend");
const MAX_BODY_SIZE = 1024 * 1024; // 1 MB

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > MAX_BODY_SIZE) {
        reject(new Error("Request body too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function serveStaticFile(res, pathname) {
  let safePath = pathname === "/" ? "/pages/index.html" : pathname;
  if (safePath.endsWith(".html") && !safePath.startsWith("/pages/")) {
    safePath = "/pages" + safePath;
  }
  const resolved = path.resolve(FRONTEND_ROOT, "." + safePath);

  if (!resolved.startsWith(FRONTEND_ROOT)) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    return res.end("Forbidden");
  }

  fs.readFile(resolved, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      return res.end("Not Found");
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const pathname = urlObj.pathname;

    if (pathname.startsWith("/api/")) {
      const handledAuth = await handleAuthRoutes(req, res, pathname, parseBody, sendJson);
      if (handledAuth !== false) return;

      const handledMed = await handleMedicineRoutes(req, res, urlObj, sendJson);
      if (handledMed !== false) return;

      const handledStore = await handleStoreRoutes(req, res, urlObj, sendJson);
      if (handledStore !== false) return;

      const handledFav = await handleFavouriteRoutes(req, res, pathname, parseBody, sendJson);
      if (handledFav !== false) return;

      const handledContact = await handleContactRoutes(req, res, pathname, parseBody, sendJson);
      if (handledContact !== false) return;

      return sendJson(res, 404, { error: "API endpoint not found." });
    }

    serveStaticFile(res, pathname);
  } catch (err) {
    console.error("Server error:", err.message);
    if (!res.headersSent) {
      const status = err.message === "Invalid JSON body" ? 400 : 500;
      sendJson(res, status, { error: err.message || "Internal server error." });
    }
  }
});

pool
  .query("SELECT 1")
  .then(() => {
    console.log("MySQL connection pool ready.");
  })
  .catch((err) => {
    console.warn("MySQL connection warning (check .env & MySQL service):", err.message);
  });

server.listen(PORT, () => {
  console.log(`QuickMeds server running at http://localhost:${PORT}`);
});
