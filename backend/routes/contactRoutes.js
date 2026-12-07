const pool = require("../config/db");

async function handleContactRoutes(req, res, pathname, parseBody, sendJson) {
  if (req.method === "POST" && pathname === "/api/contact") {
    const body = await parseBody(req);
    const fullName = (body.fullName || "").trim();
    const email = (body.email || "").trim();
    const subject = (body.subject || "").trim();
    const message = (body.message || "").trim();

    if (!fullName || !email || !subject || !message) {
      return sendJson(res, 400, { error: "All contact form fields are required." });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { error: "Please provide a valid email address." });
    }

    const [result] = await pool.query(
      "INSERT INTO contact_messages (full_name, email, subject, message) VALUES (?, ?, ?, ?)",
      [fullName, email, subject, message]
    );

    return sendJson(res, 201, {
      message: "Contact message saved successfully.",
      id: result.insertId
    });
  }
  return false;
}

module.exports = handleContactRoutes;
