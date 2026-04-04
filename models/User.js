'use strict';

const pool = require("../config/db");

class User {
  static async findByEmail(email) {
    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [id]);
    return rows[0];
  }

  static async create(name, email, passwordHash, role = 'alumnus') {
    const [result] = await pool.query(
      "INSERT INTO users (full_name, email, password_hash, is_verified, role) VALUES (?, ?, ?, ?, ?)",
      [name, email, passwordHash, false, role]
    );
    return result.insertId;
  }

  static async updateVerificationStatus(userId, isVerified) {
    await pool.query("UPDATE users SET is_verified = ? WHERE id = ?", [isVerified, userId]);
  }

  static async createVerificationCode(userId, code) {
    await pool.query("INSERT INTO verification_codes (user_id, code) VALUES (?, ?)", [userId, code]);
  }

  static async findVerificationCode(userId, code) {
    const [rows] = await pool.query(
      "SELECT * FROM verification_codes WHERE user_id = ? AND code = ?",
      [userId, code]
    );
    return rows[0];
  }

  static async deleteVerificationCode(userId) {
    await pool.query("DELETE FROM verification_codes WHERE user_id = ?", [userId]);
  }
}

module.exports = User;
