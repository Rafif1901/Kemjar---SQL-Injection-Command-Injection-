const router = require("express").Router();
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { createRateLimiter } = require("../middleware/rateLimit");
const auth = require("../controllers/authController");
const users = require("../controllers/userController");
const admin = require("../controllers/adminController");
const tools = require("../controllers/toolsController");

const loginLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 20,
  message: "Too many login attempts. Please try again in a minute.",
});

const registerLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 10,
  message: "Too many registration attempts. Please try again later.",
});

const pingLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 15,
  message: "Too many ping requests. Please slow down.",
});

const searchLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 60,
  message: "Too many search requests. Please slow down.",
});

router.get("/", (req, res) =>
  res.json({ message: "Finpro Kemjar API (secured)" })
);

router.post("/users/login", loginLimiter, auth.login);
router.post("/users/register", registerLimiter, auth.register);
router.get("/users/me", requireAuth, auth.me);
router.get("/users/search", requireAuth, searchLimiter, users.search);

router.post("/tools/ping", requireAuth, pingLimiter, tools.ping);

router.get("/admin/users", requireAuth, requireAdmin, admin.listUsers);
router.patch("/admin/users/:id/role", requireAuth, requireAdmin, admin.changeRole);
router.delete("/admin/users/:id", requireAuth, requireAdmin, admin.deleteUser);

module.exports = router;
