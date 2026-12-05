const User = require("../models/userModel");

const SEARCH_TERM_REGEX = /^[a-zA-Z0-9\s.-]{1,100}$/;

// GET /users/search?name=...
// Regular users get name + username only; admins get safe profile columns (excluding password).
exports.search = async (req, res) => {
  const rawName = req.query.name;

  if (typeof rawName !== "string") {
    return res.status(400).json({ message: "Search term is required" });
  }

  const name = rawName.trim();
  if (!name) {
    return res.status(400).json({ message: "Search term is required" });
  }

  if (!SEARCH_TERM_REGEX.test(name) || name.includes("--")) {
    return res.status(400).json({
      message: "Invalid search query. Only letters, numbers, spaces, '.', and '-' are allowed.",
    });
  }

  try {
    const rows =
      req.user.role === "admin"
        ? await User.searchByNameFull(name)
        : await User.searchByNameBasic(name);
    return res.json({ count: rows.length, data: rows });
  } catch (err) {
    console.error("Search error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
