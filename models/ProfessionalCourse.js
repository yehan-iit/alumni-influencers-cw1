'use strict';
const pool = require("../config/db");

class ProfessionalCourse {
  static async findAllByUserId(userId) {
    const [rows] = await pool.query("SELECT * FROM professional_courses WHERE user_id = ?", [userId]);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query("SELECT * FROM professional_courses WHERE id = ?", [id]);
    return rows[0];
  }

  static async create(userId, data) {
    const { course_name, provider_name, course_url, completion_date } = data;
    await pool.query(
      "INSERT INTO professional_courses (user_id, course_name, provider_name, course_url, completion_date) VALUES (?, ?, ?, ?, ?)",
      [userId, course_name, provider_name, course_url, completion_date]
    );
  }

  static async update(id, data) {
    const { course_name, provider_name, course_url, completion_date } = data;
    await pool.query(
      "UPDATE professional_courses SET course_name = ?, provider_name = ?, course_url = ?, completion_date = ? WHERE id = ?",
      [course_name, provider_name, course_url, completion_date, id]
    );
  }

  static async delete(id) {
    await pool.query("DELETE FROM professional_courses WHERE id = ?", [id]);
  }
}

module.exports = ProfessionalCourse;
