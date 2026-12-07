const pool = require("../config/db");

function getStatusFromQty(qty) {
  if (qty > 10) return "In Stock";
  if (qty > 0) return "Low Stock";
  return "Out of Stock";
}

async function getMedicines(req, res, urlObj, sendJson) {
  const search = (urlObj.searchParams.get("search") || "").trim().toLowerCase();
  const category = (urlObj.searchParams.get("category") || "").trim();
  const availability = (urlObj.searchParams.get("availability") || "").trim();
  const sort = (urlObj.searchParams.get("sort") || "name-asc").trim();

  let sql = `
    SELECT m.*,
      COALESCE(MAX(si.quantity), 0) AS max_quantity,
      SUM(CASE WHEN si.quantity > 0 THEN 1 ELSE 0 END) AS listed_stores
    FROM medicines m
    LEFT JOIN store_inventory si ON m.id = si.medicine_id
    WHERE 1=1
  `;
  const params = [];

  if (search) {
    sql += " AND (LOWER(m.name) LIKE ? OR LOWER(m.generic_name) LIKE ? OR LOWER(m.brand_name) LIKE ? OR LOWER(m.strength) LIKE ?)";
    params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
  }

  if (category && category !== "All") {
    sql += " AND m.category = ?";
    params.push(category);
  }

  sql += " GROUP BY m.id";

  const [rows] = await pool.query(sql, params);

  let results = rows.map((row) => ({
    id: row.id,
    name: row.name,
    generic_name: row.generic_name,
    brand_name: row.brand_name,
    strength: row.strength,
    dosage_form: row.dosage_form,
    packaging: row.packaging,
    category: row.category,
    unit: row.unit,
    description: row.description,
    image_url: row.image_url,
    price: Number(row.price || 0),
    prescription_required: Boolean(row.prescription_required),
    last_updated: row.last_updated,
    listed_stores: Number(row.listed_stores || 0),
    overall_status: getStatusFromQty(Number(row.max_quantity || 0))
  }));

  if (availability && availability !== "All") {
    results = results.filter((m) => m.overall_status === availability);
  }

  if (sort === "name-desc") {
    results.sort((a, b) => b.name.localeCompare(a.name));
  } else if (sort === "availability") {
    const rank = { "In Stock": 1, "Low Stock": 2, "Out of Stock": 3 };
    results.sort((a, b) => (rank[a.overall_status] || 4) - (rank[b.overall_status] || 4));
  } else {
    results.sort((a, b) => a.name.localeCompare(b.name));
  }

  return sendJson(res, 200, { medicines: results });
}

async function getMedicineById(req, res, medicineId, sendJson) {
  const [medRows] = await pool.query("SELECT * FROM medicines WHERE id = ? LIMIT 1", [medicineId]);
  if (medRows.length === 0) {
    return sendJson(res, 404, { error: "Medicine not found." });
  }

  const [storeRows] = await pool.query(
    `SELECT s.id, s.name, s.location, s.address, s.phone, si.quantity
     FROM store_inventory si
     JOIN stores s ON si.store_id = s.id
     WHERE si.medicine_id = ?
     ORDER BY si.quantity DESC`,
    [medicineId]
  );

  const stores = storeRows.map((row) => ({
    id: row.id,
    name: row.name,
    location: row.location,
    address: row.address,
    phone: row.phone,
    quantity: row.quantity,
    status: getStatusFromQty(row.quantity)
  }));

  return sendJson(res, 200, { medicine: medRows[0], stores });
}

module.exports = { getMedicines, getMedicineById };
