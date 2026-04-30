'use strict';

const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const User = require("../models/User");
const AlumniProfile = require("../models/AlumniProfile");

// Email transporter configuration (currently unused in the code below but preserved)
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

exports.showRegister = (req, res) => {
  res.render("register", { csrfToken: req.csrfToken(), error: null });
};

exports.register = async (req, res) => {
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
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.render("register", {
        csrfToken: req.csrfToken(),
        error: "Email already exists",
      });
    }

    // 3. Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Insert user into database
    const userId = await User.create(name, email, hashedPassword);

    // 4.1 Create alumni profile
    await AlumniProfile.create(userId);

    // const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    // await User.createVerificationCode(userId, verificationCode);

    res.redirect(`/auth/login`);

  } catch (error) {
    console.error("Registration Error:", error);
    res.render("error", { message: error.message });
  }
};

exports.showLogin = (req, res) => {
  res.render("login", { csrfToken: req.csrfToken(), error: null });
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Fetch user by email
    const user = await User.findByEmail(email);

    if (!user) {
      return res.render("login", {
        csrfToken: req.csrfToken(),
        error: "Invalid email or password",
      });
    }

    // 2. Compare hashed password
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.render("login", {
        csrfToken: req.csrfToken(),
        error: "Invalid email or password",
      });
    }

    // 3. Set up session
    req.session.user = {
      id: user.id,
      name: user.full_name,
      email: user.email,
      role: user.role
    };

    if (user.role === 'admin') {
      res.redirect("/admin/dashboard");
    } else if (user.role === 'developer') {
      res.redirect("/developer/api-keys");
    } else {
      res.redirect("/profile/view");
    }
  } catch (error) {
    console.error("Login Error:", error);
    res.render("error", { message: error.message });
  }
};

exports.dashboard = (req, res) => {
  res.render("dashboard", { csrfToken: req.csrfToken() });
};

exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.render("error", { message: "Logout failed" });
    }
    res.clearCookie("connect.sid");
    res.redirect("/auth/login");
  });
};

exports.checkAuth = (req, res) => {
  res.send(`Authenticated as ${req.session.user.name}`);
};
