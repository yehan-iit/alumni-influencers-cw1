const express = require("express");
const apiAuthMiddleware = require("../middleware/apiAuthMiddleware");
const apiController = require("../controllers/apiController");

const router = express.Router();

// Apply API Auth to all routes in this router
router.use(apiAuthMiddleware);

router.get("/bidding/winner", apiController.getHighestBidWinner);

module.exports = router;
