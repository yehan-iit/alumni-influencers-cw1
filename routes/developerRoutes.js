const express = require("express");
const csrf = require("csurf");
const developerController = require("../controllers/developerController");
const { requireLogin } = require("../middleware/authMiddleware");

const router = express.Router();
const csrfProtection = csrf();

const requireDeveloper = (req, res, next) => {
  if (req.session.user && req.session.user.role === 'developer') {
    return next();
  }
  res.message("Unauthorized. Developer access only.");
  res.redirect("/developer/login");
};

router.get("/register", csrfProtection, developerController.showRegister);
router.post("/register", csrfProtection, developerController.register);

router.get("/login", csrfProtection, developerController.showLogin);
router.post("/login", csrfProtection, developerController.login);

router.get("/api-keys", csrfProtection, requireLogin, requireDeveloper, developerController.showApiKeys);
router.post("/api-keys/generate", csrfProtection, requireLogin, requireDeveloper, developerController.generateApiKey);
router.post("/api-keys/revoke/:id", csrfProtection, requireLogin, requireDeveloper, developerController.revokeApiKey);
router.get("/api-keys/logs/:id", csrfProtection, requireLogin, requireDeveloper, developerController.viewApiLogs);

module.exports = router;
