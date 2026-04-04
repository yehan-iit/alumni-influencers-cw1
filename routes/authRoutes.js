const express = require("express");
const csrf = require("csurf");
const { requireLogin } = require("../middleware/authMiddleware");
const authController = require("../controllers/authController");

const router = express.Router();
const csrfProtection = csrf();

router.get("/register", csrfProtection, authController.showRegister);
router.post("/register", csrfProtection, authController.register);

router.get("/login", csrfProtection, authController.showLogin);
router.post("/login", csrfProtection, authController.login);

// router.get("/dashboard", csrfProtection, requireLogin, authController.dashboard);
router.post("/logout", csrfProtection, requireLogin, authController.logout);
router.get("/logout", requireLogin, authController.logout);

router.get("/check-auth", requireLogin, authController.checkAuth);

module.exports = router;
