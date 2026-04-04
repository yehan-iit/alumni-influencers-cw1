'use strict';
const pool = require("../config/db");

class Bid {
  static async findByUserIdAndDate(userId, date) {
    const [rows] = await pool.query(
      "SELECT * FROM bids WHERE user_id = ? AND slot_date = ?",
      [userId, date]
    );
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await pool.query("SELECT * FROM bids WHERE id = ?", [id]);
    return rows[0];
  }

  static async findAllByUserId(userId) {
    const [rows] = await pool.query(
      "SELECT * FROM bids WHERE user_id = ? ORDER BY slot_date DESC",
      [userId]
    );
    return rows;
  }

  static async findMaxActiveBidByDate(date) {
    const [rows] = await pool.query(
      "SELECT MAX(bid_amount) as max_amount FROM bids WHERE slot_date = ? AND status = 'active'",
      [date]
    );
    return rows[0].max_amount;
  }

  static async findWinnerForDate(date) {
    const query = `
      SELECT b.*, u.full_name as winner_name 
      FROM bids b
      JOIN users u ON b.user_id = u.id
      WHERE b.slot_date = ? 
        AND b.status = 'active'
      ORDER BY b.bid_amount DESC, b.created_at ASC
      LIMIT 1
    `;
    const [rows] = await pool.query(query, [date]);
    return rows[0];
  }

  static async countWonSlotsInMonth(userId) {
    const query = `
      SELECT COUNT(*) as won_count 
      FROM bids b1 
      WHERE b1.user_id = ? 
        AND b1.status = 'active'
        AND MONTH(b1.slot_date) = MONTH(CURRENT_DATE())
        AND YEAR(b1.slot_date) = YEAR(CURRENT_DATE())
        AND b1.bid_amount >= (
          SELECT COALESCE(MAX(b2.bid_amount), 0) 
          FROM bids b2 
          WHERE b2.slot_date = b1.slot_date 
            AND b2.status = 'active'
        )
    `;
    const [rows] = await pool.query(query, [userId]);
    return rows[0].won_count;
  }

  static async create(userId, data) {
    const { slot_date, bid_amount } = data;
    await pool.query(
      "INSERT INTO bids (user_id, slot_date, bid_amount, status) VALUES (?, ?, ?, 'active')",
      [userId, slot_date, bid_amount]
    );
  }

  static async updateAmount(id, amount) {
    await pool.query("UPDATE bids SET bid_amount = ?, status = 'active' WHERE id = ?", [amount, id]);
  }

  static async cancel(id) {
    await pool.query("UPDATE bids SET status = 'cancelled' WHERE id = ?", [id]);
  }

  static async delete(id) {
    await pool.query("DELETE FROM bids WHERE id = ?", [id]);
  }
}

module.exports = Bid;
