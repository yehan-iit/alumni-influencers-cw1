'use strict';

const Bid = require("../models/Bid");

exports.viewBidding = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    // Parallel fetch: tomorrow's bid and monthly won count
    const [tomorrowBid, wonCount] = await Promise.all([
      Bid.findByUserIdAndDate(userId, tomorrowStr),
      Bid.countWonSlotsInMonth(userId)
    ]);

    const remainingLimit = Math.max(0, 3 - wonCount);

    res.render("bidding/index", {
      csrfToken: req.csrfToken(),
      tomorrowBid,
      tomorrowStr,
      remainingLimit
    });
  } catch (error) {
    console.error("View Bidding Error:", error);
    res.render("error", { message: error.message });
  }
};

exports.placeBid = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const { slot_date, bid_amount } = req.body;
    
    // Safety check just in case they bypass the UI
    const wonCount = await Bid.countWonSlotsInMonth(userId);
    if (wonCount >= 3) {
      res.message("Monthly limit reached. You cannot place more bids.");
      return res.redirect("/bidding");
    }

    await Bid.create(userId, { slot_date, bid_amount });
    res.message("Bid placed successfully!");
    res.redirect("/bidding");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

exports.updateBid = async (req, res) => {
  try {
    const { bid_amount } = req.body;
    const newAmount = parseFloat(bid_amount);
    
    const currentBid = await Bid.findById(req.params.id);
    
    if (newAmount <= parseFloat(currentBid.bid_amount)) {
      res.message("New bid amount must be greater than the current amount ($" + currentBid.bid_amount + ")");
      return res.redirect("/bidding");
    }

    await Bid.updateAmount(req.params.id, newAmount);
    res.message("Bid updated successfully!");
    res.redirect("/bidding");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

exports.cancelBid = async (req, res) => {
  try {
    await Bid.cancel(req.params.id);
    res.message("Bid cancelled.");
    res.redirect("/bidding");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

exports.viewStatus = async (req, res) => {
  try {
    const bidId = req.params.id;
    const bid = await Bid.findById(bidId);
    
    if (!bid) {
      return res.render("error", { message: "Bid not found" });
    }

    const maxAmount = await Bid.findMaxActiveBidByDate(bid.slot_date);
    
    const isWinning = parseFloat(bid.bid_amount) >= parseFloat(maxAmount) && bid.status === 'active';

    res.render("bidding/status", {
      bid,
      isWinning,
      maxAmount
    });
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

exports.viewHistory = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const bids = await Bid.findAllByUserId(userId);
    res.render("bidding/history", { bids });
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

exports.viewMonthlyLimit = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const wonCount = await Bid.countWonSlotsInMonth(userId);
    const remainingLimit = Math.max(0, 3 - wonCount);

    res.render("bidding/limit", {
      wonCount,
      remainingLimit
    });
  } catch (error) {
    res.render("error", { message: error.message });
  }
};
