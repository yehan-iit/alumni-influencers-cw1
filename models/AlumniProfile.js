'use strict';

const pool = require("../config/db");

class AlumniProfile {
  static async create(userId) {
    await pool.query("INSERT INTO alumni_profiles (user_id) VALUES (?)", [userId]);
  }

  static async findByUserId(userId) {
    const [rows] = await pool.query("SELECT * FROM alumni_profiles WHERE user_id = ?", [userId]);
    return rows[0];
  }

  static async update(userId, data) {
    const { biography, linkedin_url, profile_image_data } = data;
    await pool.query(
      "UPDATE alumni_profiles SET biography = ?, linkedin_url = ?, profile_image_data = ? WHERE user_id = ?",
      [biography, linkedin_url, profile_image_data, userId]
    );
  }
}

module.exports = AlumniProfile;
