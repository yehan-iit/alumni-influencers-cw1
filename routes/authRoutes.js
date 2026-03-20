const express = require("express");
const bcrypt = require("bcryptjs");
const csrf = require("csurf");
const nodemailer = require("nodemailer");
const { requireLogin } = require("../middleware/authMiddleware");
const pool = require("../config/db");

const router = express.Router();

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});
const csrfProtection = csrf();

router.get("/register", csrfProtection, (req, res) => {
  res.render("register", { csrfToken: req.csrfToken(), error: null });
});

router.post("/register", csrfProtection, async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Email Domain Validation
    if (!email.endsWith("@iit.ac.lk") && !email.endsWith("@my.westminster.ac.uk")) {
      return res.render("register", {
        csrfToken: req.csrfToken(),
        error: "Registration is restricted to @iit.ac.lk or @my.westminster.ac.uk domains.",
      });
    }

    // 2. Check if user already exists
    const [existingUsers] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
    if (existingUsers.length > 0) {
      return res.render("register", {
        csrfToken: req.csrfToken(),
        error: "Email already exists",
      });
    }

    // 3. Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Insert unverified user into database
    const [result] = await pool.query(
      "INSERT INTO users (full_name, email, password_hash, is_verified) VALUES (?, ?, ?, ?)",
      [name, email, hashedPassword, false]
    );
    const userId = result.insertId;

    // 5. Generate and store verification code (6-digit)
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    await pool.query("INSERT INTO verification_codes (user_id, code) VALUES (?, ?)", [userId, verificationCode]);

    // 6. Send the verification code via email
    console.log(`✅ VERIFICATION CODE FOR ${email}: ${verificationCode}`); // Debugging Log

    await transporter.sendMail({
      from: '"Phantasmagoria Ltd" <no-reply@phantasmagoria.com>',
      to: email,
      subject: "Your Verification Code",
      text: `Your verification code is: ${verificationCode}`,
      html: `<b>Your verification code is: ${verificationCode}</b>`,
    }).catch(err => console.error("Email Sending Error (using Log instead):", err.message));

    res.redirect(`/auth/verify?email=${email}`);
  } catch (error) {
    console.error("Registration Error:", error);
    res.render("error", { message: error.message });
  }
});

router.get("/verify", csrfProtection, (req, res) => {
  const email = req.query.email;
  res.render("verify", { csrfToken: req.csrfToken(), email, error: null });
});
router.post("/verify", csrfProtection, async (req, res) => {
  try {
    const { email, code } = req.body;

    // 1. Find user and their code
    const [users] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
    if (users.length === 0) return res.render("error", { message: "User not found" });
    const userId = users[0].id;

    // 2. Verify the code
    const [codes] = await pool.query("SELECT * FROM verification_codes WHERE user_id = ? AND code = ?", [userId, code]);

    if (codes.length === 0) {
      return res.render("verify", {
        csrfToken: req.csrfToken(),
        email,
        error: "Invalid or expired verification code",
      });
    }

    // 3. Activate user and delete the code
    await pool.query("UPDATE users SET is_verified = ? WHERE id = ?", [true, userId]);
    await pool.query("DELETE FROM verification_codes WHERE user_id = ?", [userId]);

    res.redirect("/auth/login");
  } catch (error) {
    console.error("Verification Error:", error);
    res.render("error", { message: error.message });
  }
});

router.get("/login", csrfProtection, (req, res) => {
  res.render("login", { csrfToken: req.csrfToken(), error: null });
});

router.post("/login", csrfProtection, async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Fetch user by email from MySQL
    const [users] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
    const user = users[0];

    if (!user) {
      return res.render("login", {
        csrfToken: req.csrfToken(),
        error: "Invalid email or password",
      });
    }

    // Checking if the user is verified
    if (!user.is_verified) {
      return res.redirect(`/auth/verify?email=${email}`);
    }

    // 2. Compare hashed password
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.render("login", {
        csrfToken: req.csrfToken(),
        error: "Invalid email or password",
      });
    }

    // 3. Set up session with database user details
    req.session.user = {
      id: user.id,
      name: user.full_name,
      email: user.email,
      role: user.role
    };

    res.redirect("/auth/dashboard");
  } catch (error) {
    console.error("Login Error:", error);
    res.render("error", { message: error.message });
  }
});

router.get("/dashboard", csrfProtection, requireLogin, (req, res) => {
  res.render("dashboard", { csrfToken: req.csrfToken() });
});

router.post("/logout", csrfProtection, requireLogin, (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.render("error", { message: "Logout failed" });
    }
    res.clearCookie("connect.sid");
    res.redirect("/");
  });
});

router.get("/check-auth", requireLogin, (req, res) => {
  res.send(`Authenticated as ${req.session.user.name}`);
});

module.exports = router;
