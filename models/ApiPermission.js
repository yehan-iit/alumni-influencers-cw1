'use strict';
const pool = require("../config/db");

class ApiPermission {
  static async findAllByTokenId(tokenId) {
    const [rows] = await pool.query(
      "SELECT * FROM api_permissions WHERE api_token_id = ?",
      [tokenId]
    );
    return rows;
  }

  static async create(tokenId, permission) {
    await pool.query(
      "INSERT INTO api_permissions (api_token_id, permission) VALUES (?, ?)",
      [tokenId, permission]
    );
  }

  static async bulkCreate(tokenId, permissions) {
    if (!permissions || permissions.length === 0) return;
    const values = permissions.map(p => [tokenId, p]);
    await pool.query(
      "INSERT INTO api_permissions (api_token_id, permission) VALUES ?",
      [values]
    );
  }

  static async checkPermission(tokenId, permission) {
    const [rows] = await pool.query(
      "SELECT * FROM api_permissions WHERE api_token_id = ? AND permission = ?",
      [tokenId, permission]
    );
    return rows.length > 0;
  }
}

module.exports = ApiPermission;
