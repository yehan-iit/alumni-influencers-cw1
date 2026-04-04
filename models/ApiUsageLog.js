'use strict';
const pool = require("../config/db");

class ApiUsageLog {
  static async findAllByTokenId(tokenId) {
    const [rows] = await pool.query(
      "SELECT * FROM api_usage_logs WHERE api_token_id = ? ORDER BY used_at DESC",
      [tokenId]
    );
    return rows;
  }

  static async create(tokenId) {
    await pool.query("INSERT INTO api_usage_logs (api_token_id) VALUES (?)", [tokenId]);
  }
}

module.exports = ApiUsageLog;
