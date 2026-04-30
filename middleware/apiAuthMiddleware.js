'use strict';

const ApiToken = require("../models/ApiToken");
const ApiUsageLog = require("../models/ApiUsageLog");
const ApiPermission = require("../models/ApiPermission");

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

const requirePermission = (permission) => {
  return async (req, res, next) => {
    try {
      if (!req.apiToken) {
        return res.status(500).json({
          success: false,
          message: "Internal Error: API Auth required before permission check"
        });
      }

      const hasPerm = await ApiPermission.checkPermission(req.apiToken.id, permission);
      if (!hasPerm) {
        return res.status(403).json({
          success: false,
          message: `Forbidden: Missing required permission '${permission}'`
        });
      }
      next();
    } catch (error) {
      console.error("Permission Check Error:", error);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  };
};

module.exports = { apiAuthMiddleware, requirePermission };
