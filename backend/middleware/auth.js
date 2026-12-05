const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

const SECRET = process.env.JWT_SECRET;
if (!SECRET) {
  throw new Error("JWT_SECRET environment variable must be set");
}

function sign(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    SECRET,
    { algorithm: "HS256", expiresIn: "6h" }
  );
}

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : null;
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  let payload;
  try {
    payload = jwt.verify(token, SECRET, { algorithms: ["HS256"] });
  } catch (e) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  if (!payload || !Number.isInteger(payload.id)) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  try {
    // Sync role and account existence from DB to prevent stale-token privilege escalation
    const user = await User.findById(payload.id);
    if (!user) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    req.user = user;
    return next();
  } catch (err) {
    console.error("Auth lookup error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin only" });
  }
  return next();
}

module.exports = { sign, requireAuth, requireAdmin };
