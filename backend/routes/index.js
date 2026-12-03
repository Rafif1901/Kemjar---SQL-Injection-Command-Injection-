const router = require("express").Router();
const { requireAuth, requireAdmin } = require("../middleware/auth");
const auth = require("../controllers/authController");
const users = require("../controllers/userController");
const admin = require("../controllers/adminController");
const tools = require("../controllers/toolsController");

router.get("/", (req, res) =>
  res.json({ message: "Finpro Kemjar lab target API (intentionally vulnerable)" })
);

router.post("/users/login", auth.login);
router.post("/users/register", auth.register);
router.get("/users/me", requireAuth, auth.me);
router.get("/users/search", requireAuth, users.search);

router.post("/tools/ping", requireAuth, tools.ping);

router.get("/admin/users", requireAuth, requireAdmin, admin.listUsers);
router.patch("/admin/users/:id/role", requireAuth, requireAdmin, admin.changeRole);
router.delete("/admin/users/:id", requireAuth, requireAdmin, admin.deleteUser);

module.exports = router;
