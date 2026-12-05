require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const pool = require("../config/db");
const User = require("../models/userModel");
const seed = require("../data/seed.json");

(async () => {
  await User.initSchema();
  let added = 0;
  for (const u of seed) {
    const hashedPassword = User.hashPassword(u.password);
    const r = await pool.query(
      `INSERT INTO users (name, username, email, password, role)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (username) DO UPDATE
         SET name=EXCLUDED.name, email=EXCLUDED.email,
             password=EXCLUDED.password, role=EXCLUDED.role`,
      [u.name, u.username, u.email, hashedPassword, u.role]
    );
    added += r.rowCount;
  }
  const count = await pool.query("SELECT COUNT(*) FROM users");
  console.log(`Seeded ${added} rows. Total users: ${count.rows[0].count}`);
  await pool.end();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
