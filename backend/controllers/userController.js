const User = require("../models/userModel");

// GET /users/search?name=...   (SQL injection target #2)
// Regular users get name + username only; admins get every column.
exports.search = async (req, res) => {
  const name = String(req.query.name || "");
  try {
    const rows =
      req.user.role === "admin"
        ? await User.searchByNameFull(name)
        : await User.searchByNameBasic(name);
    res.json({ count: rows.length, data: rows });
  } catch (err) {
    res.status(500).json({ message: "Database error", error: err.message });
  }
};
