'use strict';
const pool = require("../config/db");

exports.showDashboard = async (req, res) => {
  try {
    // 1. Most Common Job Titles
    const [jobTitles] = await pool.query(`
      SELECT job_title as label, COUNT(*) as value 
      FROM employment_history 
      GROUP BY job_title 
      ORDER BY value DESC 
      LIMIT 5
    `);

    // 2. Top Employers
    const [topEmployers] = await pool.query(`
      SELECT company_name as label, COUNT(*) as value 
      FROM employment_history 
      GROUP BY company_name 
      ORDER BY value DESC 
      LIMIT 5
    `);

    // 3. Most Popular Certifications
    const [popularCerts] = await pool.query(`
      SELECT certification_name as label, COUNT(*) as value 
      FROM certifications 
      GROUP BY certification_name 
      ORDER BY value DESC 
      LIMIT 5
    `);

    // 4. Most Popular Professional Courses
    const [popularCourses] = await pool.query(`
      SELECT course_name as label, COUNT(*) as value 
      FROM professional_courses 
      GROUP BY course_name 
      ORDER BY value DESC 
      LIMIT 5
    `);

    res.render("admin/dashboard", {
      user: req.session.user,
      jobTitles,
      topEmployers,
      popularCerts,
      popularCourses
    });
  } catch (error) {
    console.error("Admin Dashboard Error:", error);
    res.render("error", { message: "Failed to load dashboard data." });
  }
};
