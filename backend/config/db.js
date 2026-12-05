require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { Pool } = require("pg");

const rawConnectionString = process.env.DATABASE_URL || "";
const connectionString = rawConnectionString.replace(
  /sslmode=require\b/,
  "sslmode=verify-full"
);

const disableSsl = /sslmode=disable\b/i.test(connectionString);

const pool = new Pool({
  connectionString,
  ssl: disableSsl ? false : { rejectUnauthorized: true },
  max: 3,
});

module.exports = pool;
