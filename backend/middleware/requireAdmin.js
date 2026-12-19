const crypto = require("crypto");

module.exports = function requireAdmin(req, res, next) {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey || configuredKey.length < 32) {
    return res.status(503).json({ message: "Admin access is not configured." });
  }
  const suppliedKey = req.get("X-Admin-Api-Key") || "";
  const expected = Buffer.from(configuredKey);
  const supplied = Buffer.from(suppliedKey);
  if (expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) {
    return res.status(401).json({ message: "Admin authorization required." });
  }
  return next();
};
