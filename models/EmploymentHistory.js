'use strict';
const pool = require("../config/db");

class EmploymentHistory {
  static async findAllByUserId(userId) {
    const [rows] = await pool.query("SELECT * FROM employment_history WHERE user_id = ?", [userId]);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query("SELECT * FROM employment_history WHERE id = ?", [id]);
    return rows[0];
  }

  static async create(userId, data) {
    const { job_title, company_name, start_date, end_date } = data;
    await pool.query(
      "INSERT INTO employment_history (user_id, job_title, company_name, start_date, end_date) VALUES (?, ?, ?, ?, ?)",
      [userId, job_title, company_name, start_date, end_date]
    );
  }

  static async update(id, data) {
    const { job_title, company_name, start_date, end_date } = data;
    await pool.query(
      "UPDATE employment_history SET job_title = ?, company_name = ?, start_date = ?, end_date = ? WHERE id = ?",
      [job_title, company_name, start_date, end_date, id]
    );
  }

  static async delete(id) {
    await pool.query("DELETE FROM employment_history WHERE id = ?", [id]);
  }
}

module.exports = EmploymentHistory;
