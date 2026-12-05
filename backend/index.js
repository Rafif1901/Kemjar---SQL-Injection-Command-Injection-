require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const routes = require("./routes");
const User = require("./models/userModel");

const app = express();
app.disable("x-powered-by");

// Basic HTTP security headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Content-Security-Policy", "default-src 'none'");
  next();
});

// Strict CORS allowlist (never allow wildcard '*')
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim())
  .filter((o) => o && o !== "*");

const effectiveOrigins =
  allowedOrigins.length > 0 ? allowedOrigins : ["http://localhost:3000"];

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser requests (no Origin header) or explicitly allowed origins
      if (!origin || effectiveOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "10kb" }));

// Handle malformed JSON without leaking Express stack traces
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON payload" });
  }
  return next(err);
});

let schemaReady = null;
app.use(async (req, res, next) => {
  try {
    if (!schemaReady) schemaReady = User.initSchema();
    await schemaReady;
    next();
  } catch (e) {
    schemaReady = null;
    console.error("DB init failed:", e);
    res.status(500).json({ message: "Service temporarily unavailable" });
  }
});

app.use("/", routes);

// Generic fallback error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error" });
});

if (require.main === module) {
  const port = process.env.PORT || 4000;
  app.listen(port, () => console.log(`Backend listening on :${port}`));
}

module.exports = app;
