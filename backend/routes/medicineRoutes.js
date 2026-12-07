const medicineController = require("../controllers/medicineController");

async function handleMedicineRoutes(req, res, urlObj, sendJson) {
  const pathname = urlObj.pathname;
  if (req.method === "GET" && pathname === "/api/medicines") {
    return medicineController.getMedicines(req, res, urlObj, sendJson);
  }
  if (req.method === "GET" && pathname.startsWith("/api/medicines/")) {
    const id = decodeURIComponent(pathname.replace("/api/medicines/", ""));
    if (id) {
      return medicineController.getMedicineById(req, res, id, sendJson);
    }
  }
  return false;
}

module.exports = handleMedicineRoutes;
