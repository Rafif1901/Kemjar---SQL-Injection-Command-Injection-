const User = require("../models/userModel");

exports.listUsers = async (req, res) => {
  res.json({ data: await User.listAll() });
};

exports.changeRole = async (req, res) => {
  const { role } = req.body || {};
  if (!["user", "admin"].includes(role)) {
    return res.status(400).json({ message: "role must be 'user' or 'admin'" });
  }
  const updated = await User.updateRole(Number(req.params.id), role);
  if (!updated) return res.status(404).json({ message: "User not found" });
  res.json({ message: "Role updated", user: updated });
};

exports.deleteUser = async (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) {
    return res.status(400).json({ message: "You cannot delete your own account" });
  }
  const ok = await User.remove(id);
  if (!ok) return res.status(404).json({ message: "User not found" });
  res.json({ message: "User deleted" });
};
