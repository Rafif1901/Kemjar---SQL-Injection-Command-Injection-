const User = require("../models/userModel");

function parsePositiveInt(raw) {
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) return null;
  const num = Number(raw);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

exports.listUsers = async (req, res) => {
  try {
    const data = await User.listAll();
    return res.json({ data });
  } catch (err) {
    console.error("List users error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

exports.changeRole = async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  if (id === req.user.id) {
    return res.status(400).json({ message: "You cannot change your own role" });
  }

  const { role } = req.body || {};
  if (!["user", "admin"].includes(role)) {
    return res.status(400).json({ message: "role must be 'user' or 'admin'" });
  }

  try {
    const updated = await User.updateRole(id, role);
    if (!updated) return res.status(404).json({ message: "User not found" });
    return res.json({ message: "Role updated", user: updated });
  } catch (err) {
    console.error("Change role error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

exports.deleteUser = async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ message: "Invalid user ID" });
  }

  if (id === req.user.id) {
    return res.status(400).json({ message: "You cannot delete your own account" });
  }

  try {
    const ok = await User.remove(id);
    if (!ok) return res.status(404).json({ message: "User not found" });
    return res.json({ message: "User deleted" });
  } catch (err) {
    console.error("Delete user error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
