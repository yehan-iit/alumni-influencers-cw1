'use strict';
const pool = require("../config/db");

class Licence {
  static async findAllByUserId(userId) {
    const [rows] = await pool.query("SELECT * FROM licences WHERE user_id = ?", [userId]);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query("SELECT * FROM licences WHERE id = ?", [id]);
    return rows[0];
  }

  static async create(userId, data) {
    const { licence_name, awarding_body, licence_url, completion_date } = data;
    await pool.query(
      "INSERT INTO licences (user_id, licence_name, awarding_body, licence_url, completion_date) VALUES (?, ?, ?, ?, ?)",
      [userId, licence_name, awarding_body, licence_url, completion_date]
    );
  }

  static async update(id, data) {
    const { licence_name, awarding_body, licence_url, completion_date } = data;
    await pool.query(
      "UPDATE licences SET licence_name = ?, awarding_body = ?, licence_url = ?, completion_date = ? WHERE id = ?",
      [licence_name, awarding_body, licence_url, completion_date, id]
    );
  }

  static async delete(id) {
    await pool.query("DELETE FROM licences WHERE id = ?", [id]);
  }
}

module.exports = Licence;
