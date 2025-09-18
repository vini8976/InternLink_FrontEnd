const pool = require("./db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// Register User
async function registerUser(email, password) {
  // 1. check if user exists
  const existing = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  if (existing.rows.length > 0) {
    throw new Error("User already exists");
  }

  // 2. hash password
  const hashed = await bcrypt.hash(password, 10);

  // 3. insert new user
  await pool.query("INSERT INTO users (email, password) VALUES ($1, $2)", [email, hashed]);

  return { message: "User registered successfully" };
}

// Login User
async function loginUser(email, password) {
  // 1. find user
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  const user = result.rows[0];
  if (!user) throw new Error("User not found");

  // 2. compare password
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error("Invalid credentials");

  // 3. generate JWT
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "1h" });

  return { token, email: user.email };
}

module.exports = { registerUser, loginUser };
