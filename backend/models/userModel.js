const pool = require("../config/db");

/*
 * LAB WARNING: the functions marked [VULNERABLE] build SQL by string
 * concatenation ON PURPOSE so they can be used as SQL injection targets.
 * Passwords are stored in plaintext ON PURPOSE (lab scenario).
 * Never copy this pattern into real code.
 */

async function initSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      username TEXT UNIQUE NOT NULL,
      email TEXT NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user'
    )
  `);
}

// [VULNERABLE] login query
async function findByCredentials(username, password) {
  const sql =
    "SELECT id, name, username, email, role FROM users WHERE username = '" +
    username +
    "' AND password = '" +
    password +
    "'";
  const result = await pool.query(sql);
  return result.rows;
}

// [VULNERABLE] search for regular users (name + username columns only)
async function searchByNameBasic(term) {
  const sql =
    "SELECT name, username FROM users WHERE name ILIKE '%" + term + "%'";
  const result = await pool.query(sql);
  return result.rows;
}

// [VULNERABLE] search for admins (all columns)
async function searchByNameFull(term) {
  const sql =
    "SELECT id, name, username, email, password, role FROM users WHERE name ILIKE '%" +
    term +
    "%'";
  const result = await pool.query(sql);
  return result.rows;
}

// --- safe (parameterized) helpers ---
async function create({ name, username, email, password, role = "user" }) {
  const result = await pool.query(
    "INSERT INTO users (name, username, email, password, role) VALUES ($1,$2,$3,$4,$5) RETURNING id, name, username, email, role",
    [name, username, email, password, role]
  );
  return result.rows[0];
}

async function findByUsername(username) {
  const result = await pool.query("SELECT * FROM users WHERE username = $1", [
    username,
  ]);
  return result.rows[0];
}

async function findById(id) {
  const result = await pool.query(
    "SELECT id, name, username, email, role FROM users WHERE id = $1",
    [id]
  );
  return result.rows[0];
}

async function listAll() {
  const result = await pool.query(
    "SELECT id, name, username, email, password, role FROM users ORDER BY id"
  );
  return result.rows;
}

async function updateRole(id, role) {
  const result = await pool.query(
    "UPDATE users SET role = $1 WHERE id = $2 RETURNING id, name, username, email, role",
    [role, id]
  );
  return result.rows[0];
}

async function remove(id) {
  const result = await pool.query(
    "DELETE FROM users WHERE id = $1 RETURNING id",
    [id]
  );
  return result.rowCount > 0;
}

module.exports = {
  initSchema,
  findByCredentials,
  searchByNameBasic,
  searchByNameFull,
  create,
  findByUsername,
  findById,
  listAll,
  updateRole,
  remove,
};
