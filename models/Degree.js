'use strict';
const pool = require("../config/db");

class Degree {
  static async findAllByUserId(userId) {
    const [rows] = await pool.query("SELECT * FROM degrees WHERE user_id = ?", [userId]);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query("SELECT * FROM degrees WHERE id = ?", [id]);
    return rows[0];
  }

  static async create(userId, data) {
    const { degree_name, institution_name, degree_url, completion_date } = data;
    await pool.query(
      "INSERT INTO degrees (user_id, degree_name, institution_name, degree_url, completion_date) VALUES (?, ?, ?, ?, ?)",
      [userId, degree_name, institution_name, degree_url, completion_date]
    );
  }

  static async update(id, data) {
    const { degree_name, institution_name, degree_url, completion_date } = data;
    await pool.query(
      "UPDATE degrees SET degree_name = ?, institution_name = ?, degree_url = ?, completion_date = ? WHERE id = ?",
      [degree_name, institution_name, degree_url, completion_date, id]
    );
  }

  static async delete(id) {
    await pool.query("DELETE FROM degrees WHERE id = ?", [id]);
  }
}

module.exports = Degree;
