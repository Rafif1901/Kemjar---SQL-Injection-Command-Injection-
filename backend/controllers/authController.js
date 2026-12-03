const User = require("../models/userModel");
const { sign } = require("../middleware/auth");

// POST /users/login  (SQL injection target #1)
exports.login = async (req, res) => {
  const { username = "", password = "" } = req.body || {};
  try {
    const rows = await User.findByCredentials(String(username), String(password));
    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid username or password" });
    }
    // Like the CS8 reference: a session is only created when exactly one
    // identity is returned. Injected queries return many rows -> data leak,
    // but no single identity to log in as.
    if (rows.length === 1) {
      return res.json({
        message: "Login successful",
        token: sign(rows[0]),
        user: rows[0],
        data: rows,
      });
    }
    return res.json({
      message: "Login returned multiple identities",
      data: rows.map(({ id, name, username, email }) => ({ id, name, username, email })),
    });
  } catch (err) {
    // verbose error on purpose (helps error-based injection practice)
    res.status(500).json({ message: "Database error", error: err.message });
  }
};

// POST /users/register  (safe, parameterized)
exports.register = async (req, res) => {
  const { name, username, email, password } = req.body || {};
  if (!name || !username || !email || !password) {
    return res.status(400).json({ message: "name, username, email, password required" });
  }
  try {
    if (await User.findByUsername(username)) {
      return res.status(409).json({ message: "Username already taken" });
    }
    const user = await User.create({
      name: String(name).trim(),
      username: String(username).trim(),
      email: String(email).trim(),
      password: String(password),
      role: "user",
    });
    res.status(201).json({ message: "Account created", user });
  } catch (err) {
    res.status(500).json({ message: "Database error", error: err.message });
  }
};

// GET /users/me
exports.me = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user });
};
