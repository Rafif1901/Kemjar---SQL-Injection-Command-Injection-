const crypto = require("crypto");
const pool = require("../config/db");

const SCRYPT_PREFIX = "scrypt";
const SCRYPT_KEYLEN = 64;

function escapeLikePattern(term) {
  return term.replace(/[\\%_]/g, "\\$&");
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.scryptSync(password, salt, SCRYPT_KEYLEN).toString("hex");
  return `${SCRYPT_PREFIX}$${salt}$${derivedKey}`;
}

function timingSafeStringEqual(a, b) {
  const bufA = Buffer.from(String(a), "utf8");
  const bufB = Buffer.from(String(b), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyPassword(plainPassword, storedPassword) {
  if (typeof plainPassword !== "string" || typeof storedPassword !== "string") {
    return false;
  }

  if (storedPassword.startsWith(`${SCRYPT_PREFIX}$`)) {
    const parts = storedPassword.split("$");
    if (parts.length !== 3) return false;
    const [, salt, storedHex] = parts;
    const derived = crypto.scryptSync(plainPassword, salt, SCRYPT_KEYLEN);
    const storedBuf = Buffer.from(storedHex, "hex");
    if (derived.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derived, storedBuf);
  }

  // Backward-compatible constant-time check for pre-existing seeded plaintext records
  return timingSafeStringEqual(plainPassword, storedPassword);
}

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

// Parameterized login lookup + constant-time password verification (SQLi-safe)
async function findByCredentials(username, password) {
  const result = await pool.query(
    "SELECT id, name, username, email, password, role FROM users WHERE username = $1 LIMIT 1",
    [username]
  );
  const user = result.rows[0];
  if (!user) return null;

  const valid = verifyPassword(password, user.password);
  if (!valid) return null;

  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
  };
}

// Parameterized search for regular users (escaped LIKE wildcards + bounded LIMIT)
async function searchByNameBasic(term) {
  const safePattern = `%${escapeLikePattern(term)}%`;
  const result = await pool.query(
    "SELECT name, username FROM users WHERE name ILIKE $1 ESCAPE '\\' ORDER BY name ASC LIMIT 50",
    [safePattern]
  );
  return result.rows;
}

// Parameterized search for admins (escaped LIKE wildcards, excludes password column)
async function searchByNameFull(term) {
  const safePattern = `%${escapeLikePattern(term)}%`;
  const result = await pool.query(
    "SELECT id, name, username, email, role FROM users WHERE name ILIKE $1 ESCAPE '\\' ORDER BY id ASC LIMIT 50",
    [safePattern]
  );
  return result.rows;
}

// --- safe (parameterized) helpers ---
async function create({ name, username, email, password, role = "user" }) {
  const hashedPassword = hashPassword(password);
  const result = await pool.query(
    "INSERT INTO users (name, username, email, password, role) VALUES ($1,$2,$3,$4,$5) RETURNING id, name, username, email, role",
    [name, username, email, hashedPassword, role]
  );
  return result.rows[0];
}

async function findByUsername(username) {
  const result = await pool.query(
    "SELECT id, username FROM users WHERE username = $1 LIMIT 1",
    [username]
  );
  return result.rows[0];
}

async function findById(id) {
  const result = await pool.query(
    "SELECT id, name, username, email, role FROM users WHERE id = $1 LIMIT 1",
    [id]
  );
  return result.rows[0];
}

async function listAll() {
  const result = await pool.query(
    "SELECT id, name, username, email, role FROM users ORDER BY id ASC"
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
  hashPassword,
  verifyPassword,
  escapeLikePattern,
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
