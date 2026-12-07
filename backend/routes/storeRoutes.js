const storeController = require("../controllers/storeController");

async function handleStoreRoutes(req, res, urlObj, sendJson) {
  const pathname = urlObj.pathname;
  if (req.method === "GET" && pathname === "/api/stores") {
    return storeController.getStores(req, res, urlObj, sendJson);
  }
  if (req.method === "GET" && pathname.startsWith("/api/stores/")) {
    const id = decodeURIComponent(pathname.replace("/api/stores/", ""));
    if (id) {
      return storeController.getStoreById(req, res, id, sendJson);
    }
  }
  return false;
}

module.exports = handleStoreRoutes;
