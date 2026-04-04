'use strict';

const Bid = require("../models/Bid");

exports.getHighestBidWinner = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const winner = await Bid.findWinnerForDate(today);

    if (!winner) {
      return res.status(404).json({
        success: false,
        message: "No active bids found for today."
      });
    }

    res.json({
      success: true,
      data: {
        winner_name: winner.winner_name,
        bid_amount: winner.bid_amount,
        slot_date: today
      }
    });
  } catch (error) {
    console.error("API Get Winner Error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};
