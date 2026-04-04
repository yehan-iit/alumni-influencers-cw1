'use strict';

const ApiToken = require("../models/ApiToken");
const ApiUsageLog = require("../models/ApiUsageLog");

async function apiAuthMiddleware(req, res, next) {
  try {
    const apiKey = req.headers['x-api-key'];

    if (!apiKey) {
      return res.status(401).json({
        success: false,
        message: "API key is required"
      });
    }

    // Check if key exists and is not revoked
    const apiKeyDetails = await ApiToken.findByToken(apiKey);

    if (!apiKeyDetails) {
      return res.status(401).json({
        success: false,
        message: "Invalid or inactive API key"
      });
    }

    // Log the usage
    await ApiUsageLog.create(apiKeyDetails.id);

    // Pass the token details if needed later
    req.apiToken = apiKeyDetails;
    next();

  } catch (error) {
    console.error("API Auth Middleware Error:", error);
    return res.status(500).json({
      success: false,
      message: "Authentication failed"
    });
  }
}

module.exports = apiAuthMiddleware;
