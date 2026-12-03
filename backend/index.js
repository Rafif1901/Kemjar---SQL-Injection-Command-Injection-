require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const routes = require("./routes");
const User = require("./models/userModel");

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());

let schemaReady = null;
app.use(async (req, res, next) => {
  try {
    if (!schemaReady) schemaReady = User.initSchema();
    await schemaReady;
    next();
  } catch (e) {
    schemaReady = null;
    res.status(500).json({ message: "DB init failed", error: e.message });
  }
});

app.use("/", routes);

if (require.main === module) {
  const port = process.env.PORT || 4000;
  app.listen(port, () => console.log(`Backend listening on :${port}`));
}

module.exports = app;
