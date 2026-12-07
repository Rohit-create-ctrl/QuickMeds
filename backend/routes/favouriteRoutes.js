const pool = require("../config/db");
const { authenticateRequest } = require("../middleware/authMiddleware");

async function handleFavouriteRoutes(req, res, pathname, parseBody, sendJson) {
  if (pathname === "/api/favourites" && req.method === "GET") {
    const user = await authenticateRequest(req);
    if (!user) return sendJson(res, 401, { error: "Authentication required." });

    const [rows] = await pool.query(
      `SELECT m.id, m.name, m.strength, m.category, m.image_url
       FROM favourites f
       JOIN medicines m ON f.medicine_id = m.id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC`,
      [user.id]
    );
    return sendJson(res, 200, { favourites: rows });
  }

  if (pathname === "/api/favourites" && req.method === "POST") {
    const user = await authenticateRequest(req);
    if (!user) return sendJson(res, 401, { error: "Authentication required." });

    const body = await parseBody(req);
    const medicineId = (body.medicineId || "").trim();
    if (!medicineId) {
      return sendJson(res, 400, { error: "medicineId is required." });
    }

    const [medRows] = await pool.query("SELECT id FROM medicines WHERE id = ? LIMIT 1", [medicineId]);
    if (medRows.length === 0) {
      return sendJson(res, 404, { error: "Medicine not found." });
    }

    const [existing] = await pool.query(
      "SELECT id FROM favourites WHERE user_id = ? AND medicine_id = ? LIMIT 1",
      [user.id, medicineId]
    );
    if (existing.length > 0) {
      return sendJson(res, 409, { error: "Medicine is already in favourites." });
    }

    await pool.query(
      "INSERT INTO favourites (user_id, medicine_id) VALUES (?, ?)",
      [user.id, medicineId]
    );
    return sendJson(res, 201, { message: "Added to favourites.", medicineId });
  }

  if (pathname.startsWith("/api/favourites/") && req.method === "DELETE") {
    const user = await authenticateRequest(req);
    if (!user) return sendJson(res, 401, { error: "Authentication required." });

    const medicineId = decodeURIComponent(pathname.replace("/api/favourites/", ""));
    await pool.query(
      "DELETE FROM favourites WHERE user_id = ? AND medicine_id = ?",
      [user.id, medicineId]
    );
    return sendJson(res, 200, { message: "Removed from favourites.", medicineId });
  }

  if (pathname === "/api/recent-searches" && req.method === "GET") {
    const user = await authenticateRequest(req);
    if (!user) return sendJson(res, 401, { error: "Authentication required." });

    const [rows] = await pool.query(
      `SELECT search_term, searched_at
       FROM recent_searches
       WHERE user_id = ?
       ORDER BY searched_at DESC
       LIMIT 10`,
      [user.id]
    );
    return sendJson(res, 200, { recentSearches: rows });
  }

  if (pathname === "/api/recent-searches" && req.method === "POST") {
    const user = await authenticateRequest(req);
    if (!user) return sendJson(res, 401, { error: "Authentication required." });

    const body = await parseBody(req);
    const searchTerm = (body.searchTerm || "").trim();
    if (!searchTerm) {
      return sendJson(res, 400, { error: "searchTerm is required." });
    }

    await pool.query(
      "INSERT INTO recent_searches (user_id, search_term) VALUES (?, ?)",
      [user.id, searchTerm]
    );
    return sendJson(res, 201, { message: "Recent search saved.", searchTerm });
  }

  return false;
}

module.exports = handleFavouriteRoutes;
