'use strict';
const pool = require("../config/db");

class Certification {
  static async findAllByUserId(userId) {
    const [rows] = await pool.query("SELECT * FROM certifications WHERE user_id = ?", [userId]);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query("SELECT * FROM certifications WHERE id = ?", [id]);
    return rows[0];
  }

  static async create(userId, data) {
    const { certification_name, provider_name, certification_url, completion_date } = data;
    await pool.query(
      "INSERT INTO certifications (user_id, certification_name, provider_name, certification_url, completion_date) VALUES (?, ?, ?, ?, ?)",
      [userId, certification_name, provider_name, certification_url, completion_date]
    );
  }

  static async update(id, data) {
    const { certification_name, provider_name, certification_url, completion_date } = data;
    await pool.query(
      "UPDATE certifications SET certification_name = ?, provider_name = ?, certification_url = ?, completion_date = ? WHERE id = ?",
      [certification_name, provider_name, certification_url, completion_date, id]
    );
  }

  static async delete(id) {
    await pool.query("DELETE FROM certifications WHERE id = ?", [id]);
  }
}

module.exports = Certification;
