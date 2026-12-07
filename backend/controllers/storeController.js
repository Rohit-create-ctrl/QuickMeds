const pool = require("../config/db");

function getStatusFromQty(qty) {
  if (qty > 10) return "In Stock";
  if (qty > 0) return "Low Stock";
  return "Out of Stock";
}

async function getStores(req, res, urlObj, sendJson) {
  const search = (urlObj.searchParams.get("search") || "").trim().toLowerCase();
  const area = (urlObj.searchParams.get("area") || "").trim();

  let sql = "SELECT * FROM stores WHERE 1=1";
  const params = [];

  if (search) {
    sql += " AND (LOWER(name) LIKE ? OR LOWER(location) LIKE ? OR LOWER(address) LIKE ?)";
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  if (area && area !== "All") {
    sql += " AND location = ?";
    params.push(area);
  }

  sql += " ORDER BY name ASC";
  const [rows] = await pool.query(sql, params);

  return sendJson(res, 200, { stores: rows });
}

async function getStoreById(req, res, storeId, sendJson) {
  const [storeRows] = await pool.query("SELECT * FROM stores WHERE id = ? LIMIT 1", [storeId]);
  if (storeRows.length === 0) {
    return sendJson(res, 404, { error: "Store not found." });
  }

  const [invRows] = await pool.query(
    `SELECT m.id, m.name, m.strength, m.category, m.unit, m.image_url, si.quantity
     FROM store_inventory si
     JOIN medicines m ON si.medicine_id = m.id
     WHERE si.store_id = ?
     ORDER BY m.name ASC`,
    [storeId]
  );

  const inventory = invRows.map((row) => ({
    id: row.id,
    name: row.name,
    strength: row.strength,
    category: row.category,
    unit: row.unit,
    image_url: row.image_url,
    quantity: row.quantity,
    status: getStatusFromQty(row.quantity)
  }));

  return sendJson(res, 200, { store: storeRows[0], inventory });
}

module.exports = { getStores, getStoreById };
