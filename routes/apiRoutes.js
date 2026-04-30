const express = require("express");
const { apiAuthMiddleware, requirePermission } = require("../middleware/apiAuthMiddleware");
const apiController = require("../controllers/apiController");

const router = express.Router();

// Apply API Auth to all routes in this router
router.use(apiAuthMiddleware);

router.get("/bidding/winner", requirePermission('read:alumni_of_day'), apiController.getHighestBidWinner);

module.exports = router;
