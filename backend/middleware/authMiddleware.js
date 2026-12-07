const crypto = require("crypto");
const pool = require("../config/db");

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx > -1) {
      const key = part.slice(0, idx).trim();
      const val = decodeURIComponent(part.slice(idx + 1).trim());
      cookies[key] = val;
    }
  });
  return cookies;
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function authenticateRequest(req) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies.quickmeds_session;
  if (!token) return null;

  const tokenHash = hashToken(token);
  const [rows] = await pool.query(
    `SELECT u.id, u.full_name, u.email, u.mobile
     FROM sessions s
     JOIN users u ON s.user_id = u.id
     WHERE s.token_hash = ? AND s.expires_at > NOW()
     LIMIT 1`,
    [tokenHash]
  );

  return rows.length > 0 ? rows[0] : null;
}

module.exports = {
  parseCookies,
  hashToken,
  authenticateRequest
};
