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
  res.redirect("/auth/login");
};

router.get("/register", csrfProtection, developerController.showRegister);
router.post("/register", csrfProtection, developerController.register);

router.get("/api-keys", csrfProtection, requireLogin, requireDeveloper, developerController.showApiKeys);
router.post("/api-keys/generate", csrfProtection, requireLogin, requireDeveloper, developerController.generateApiKey);
router.post("/api-keys/revoke/:id", csrfProtection, requireLogin, requireDeveloper, developerController.revokeApiKey);
router.get("/api-keys/logs/:id", csrfProtection, requireLogin, requireDeveloper, developerController.viewApiLogs);
router.get("/api-keys/permissions/:id", csrfProtection, requireLogin, requireDeveloper, developerController.viewPermissions);
router.get("/api-keys/permissions/add/:id", csrfProtection, requireLogin, requireDeveloper, developerController.showAddPermission);
router.post("/api-keys/permissions/add/:id", csrfProtection, requireLogin, requireDeveloper, developerController.addPermission);

module.exports = router;
