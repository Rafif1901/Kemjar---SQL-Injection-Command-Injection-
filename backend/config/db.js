require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { Pool } = require("pg");

const connectionString = (process.env.DATABASE_URL || "").replace(
  /sslmode=require\b/,
  "sslmode=verify-full"
);

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  max: 3,
});

module.exports = pool;
