const authController = require("../controllers/authController");

async function handleAuthRoutes(req, res, pathname, parseBody, sendJson) {
  if (req.method === "POST" && pathname === "/api/auth/register") {
    const body = await parseBody(req);
    return authController.register(req, res, body, sendJson);
  }
  if (req.method === "POST" && pathname === "/api/auth/login") {
    const body = await parseBody(req);
    return authController.login(req, res, body, sendJson);
  }
  if (req.method === "POST" && pathname === "/api/auth/logout") {
    return authController.logout(req, res, sendJson);
  }
  if (req.method === "GET" && pathname === "/api/auth/me") {
    return authController.me(req, res, sendJson);
  }
  return false;
}

module.exports = handleAuthRoutes;
