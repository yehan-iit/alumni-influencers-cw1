const express = require("express");
const csrf = require("csurf");
const { requireLogin } = require("../middleware/authMiddleware");
const biddingController = require("../controllers/biddingController");

const router = express.Router();
const csrfProtection = csrf();

router.get("/", csrfProtection, requireLogin, biddingController.viewBidding);
router.post("/place", csrfProtection, requireLogin, biddingController.placeBid);
router.post("/update/:id", csrfProtection, requireLogin, biddingController.updateBid);
router.post("/cancel/:id", csrfProtection, requireLogin, biddingController.cancelBid);
router.get("/status/:id", csrfProtection, requireLogin, biddingController.viewStatus);
router.get("/history", csrfProtection, requireLogin, biddingController.viewHistory);
router.get("/limit", csrfProtection, requireLogin, biddingController.viewMonthlyLimit);

module.exports = router;
