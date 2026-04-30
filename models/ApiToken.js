'use strict';
const pool = require("../config/db");

class ApiToken {
  static async findAllByDeveloperId(developerId) {
    const [rows] = await pool.query(
      "SELECT * FROM api_tokens WHERE developer_user_id = ? ORDER BY created_at DESC",
      [developerId]
    );
    return rows;
  }

  static async findByToken(token) {
    const [rows] = await pool.query(
      "SELECT * FROM api_tokens WHERE token = ? AND is_revoked = FALSE",
      [token]
    );
    return rows[0];
  }

  static async create(developerId, tokenName, token) {
    const [result] = await pool.query(
      "INSERT INTO api_tokens (developer_user_id, token_name, token) VALUES (?, ?, ?)",
      [developerId, tokenName, token]
    );
    return result.insertId;
  }

  static async revoke(id) {
    await pool.query("UPDATE api_tokens SET is_revoked = TRUE WHERE id = ?", [id]);
  }
}

module.exports = ApiToken;
