const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const pool = require("../config/db");
const { parseCookies, hashToken, authenticateRequest } = require("../middleware/authMiddleware");

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function register(req, res, body, sendJson) {
  const fullName = (body.fullName || "").trim();
  const email = (body.email || "").trim().toLowerCase();
  const mobile = (body.mobile || "").trim();
  const password = body.password || "";

  if (!fullName || !email || !password) {
    return sendJson(res, 400, { error: "Full name, email, and password are required." });
  }
  if (!isValidEmail(email)) {
    return sendJson(res, 400, { error: "Please provide a valid email address." });
  }
  if (password.length < 6) {
    return sendJson(res, 400, { error: "Password must be at least 6 characters long." });
  }
  if (mobile && !/^[0-9]{10}$/.test(mobile)) {
    return sendJson(res, 400, { error: "Mobile number must be 10 digits." });
  }

  const [existing] = await pool.query("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
  if (existing.length > 0) {
    return sendJson(res, 409, { error: "An account with this email already exists." });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    "INSERT INTO users (full_name, email, mobile, password_hash) VALUES (?, ?, ?, ?)",
    [fullName, email, mobile, passwordHash]
  );

  return sendJson(res, 201, {
    message: "Registration successful.",
    user: { id: result.insertId, full_name: fullName, email, mobile }
  });
}

async function login(req, res, body, sendJson) {
  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";

  if (!email || !password) {
    return sendJson(res, 400, { error: "Email and password are required." });
  }

  const [rows] = await pool.query(
    "SELECT id, full_name, email, mobile, password_hash FROM users WHERE email = ? LIMIT 1",
    [email]
  );

  if (rows.length === 0) {
    return sendJson(res, 401, { error: "Invalid email or password." });
  }

  const user = rows[0];
  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    return sendJson(res, 401, { error: "Invalid email or password." });
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await pool.query(
    "INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)",
    [user.id, tokenHash, expiresAt]
  );

  res.setHeader(
    "Set-Cookie",
    `quickmeds_session=${rawToken}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${7 * 24 * 60 * 60}`
  );

  return sendJson(res, 200, {
    message: "Login successful.",
    user: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      mobile: user.mobile
    }
  });
}

async function logout(req, res, sendJson) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies.quickmeds_session;
  if (token) {
    await pool.query("DELETE FROM sessions WHERE token_hash = ?", [hashToken(token)]);
  }

  res.setHeader("Set-Cookie", "quickmeds_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0");
  return sendJson(res, 200, { message: "Logged out successfully." });
}

async function me(req, res, sendJson) {
  const user = await authenticateRequest(req);
  if (!user) {
    return sendJson(res, 401, { error: "Not authenticated." });
  }
  return sendJson(res, 200, { user });
}

module.exports = { register, login, logout, me };
