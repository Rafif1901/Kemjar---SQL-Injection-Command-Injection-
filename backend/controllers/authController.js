const User = require("../models/userModel");
const { sign } = require("../middleware/auth");

const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,50}$/;
const NAME_REGEX = /^[a-zA-Z0-9\s.-]{1,100}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// POST /users/login
exports.login = async (req, res) => {
  const { username, password } = req.body || {};

  if (typeof username !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Username and password are required" });
  }

  const cleanUsername = username.trim();
  if (!cleanUsername || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  if (!USERNAME_REGEX.test(cleanUsername) || password.length > 128) {
    return res.status(401).json({ message: "Invalid username or password" });
  }

  try {
    const user = await User.findByCredentials(cleanUsername, password);
    if (!user) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    return res.json({
      message: "Login successful",
      token: sign(user),
      user,
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// POST /users/register
exports.register = async (req, res) => {
  const { name, username, email, password } = req.body || {};

  if (
    typeof name !== "string" ||
    typeof username !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return res.status(400).json({ message: "name, username, email, password required" });
  }

  const cleanName = name.trim();
  const cleanUsername = username.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanName || !cleanUsername || !cleanEmail || !password) {
    return res.status(400).json({ message: "name, username, email, password required" });
  }

  if (!NAME_REGEX.test(cleanName) || cleanName.includes("--")) {
    return res.status(400).json({
      message: "Name contains invalid characters (letters, numbers, spaces, '.', '-' only)",
    });
  }

  if (!USERNAME_REGEX.test(cleanUsername)) {
    return res.status(400).json({
      message: "Username must be 3-50 characters (letters, numbers, '.', '_', '-' only)",
    });
  }

  if (cleanEmail.length > 120 || !EMAIL_REGEX.test(cleanEmail)) {
    return res.status(400).json({ message: "Invalid email address" });
  }

  if (password.length < 6 || password.length > 128) {
    return res.status(400).json({ message: "Password must be 6-128 characters" });
  }

  try {
    if (await User.findByUsername(cleanUsername)) {
      return res.status(409).json({ message: "Username already taken" });
    }

    const user = await User.create({
      name: cleanName,
      username: cleanUsername,
      email: cleanEmail,
      password,
      role: "user",
    });

    return res.status(201).json({ message: "Account created", user });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// GET /users/me
exports.me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json({ user });
  } catch (err) {
    console.error("Profile lookup error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
