const express = require("express");
const adminController = require("../controllers/adminController");
const { requireLogin } = require("../middleware/authMiddleware");

const router = express.Router();

const requireAdmin = (req, res, next) => {
  if (req.session.user && req.session.user.role === 'admin') {
    return next();
  }
  res.message("Unauthorized. Admin access only.");
  res.redirect("/auth/login");
};

router.get("/dashboard", requireLogin, requireAdmin, adminController.showDashboard);

module.exports = router;
