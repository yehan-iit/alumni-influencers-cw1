'use strict';

const User = require("../models/User");
const ApiToken = require("../models/ApiToken");
const ApiPermission = require("../models/ApiPermission");
const ApiUsageLog = require("../models/ApiUsageLog");
const bcrypt = require("bcryptjs");
const crypto = require("node:crypto");

exports.showRegister = (req, res) => {
  res.render("developer/register", { csrfToken: req.csrfToken() });
};

exports.register = async (req, res) => {
  try {
    const { full_name, email, password } = req.body;
    
    const existing = await User.findByEmail(email);
    if (existing) {
      res.message("Email already in use.");
      return res.redirect("/developer/register");
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    await User.create(full_name, email, passwordHash, 'developer');

    res.message("Developer account created. Please sign in.");
    res.redirect("/auth/login");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

exports.showApiKeys = async (req, res) => {
  try {
    const tokens = await ApiToken.findAllByDeveloperId(req.session.user.id);
    res.render("developer/api-keys", { 
      csrfToken: req.csrfToken(),
      user: req.session.user,
      tokens
    });
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

exports.generateApiKey = async (req, res) => {
  try {
    const { token_name, permissions } = req.body;
    const apiKey = crypto.randomUUID();
    
    const tokenId = await ApiToken.create(req.session.user.id, token_name, apiKey);
    
    if (permissions) {
      const permsArray = Array.isArray(permissions) ? permissions : [permissions];
      await ApiPermission.bulkCreate(tokenId, permsArray);
    }
    
    res.message("API Key generated successfully.");
    res.redirect("/developer/api-keys");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

exports.revokeApiKey = async (req, res) => {
  try {
    await ApiToken.revoke(req.params.id);
    res.message("API Key revoked.");
    res.redirect("/developer/api-keys");
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

exports.viewApiLogs = async (req, res) => {
  try {
    const tokenId = req.params.id;
    const [token, logs] = await Promise.all([
      // Need a way to get token by ID for name display, I'll add this to ApiToken model or just pass it if I have it
      // For now I'll just fetch logs.
      poolQueryToken(tokenId), // Placeholder logic or update model
      ApiUsageLog.findAllByTokenId(tokenId)
    ]);

    // Safety: check if token belongs to dev
    if (!token || token.developer_user_id !== req.session.user.id) {
       return res.render("error", { message: "Unauthorized access to logs." });
    }

    res.render("developer/logs", { token, logs });
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

exports.viewPermissions = async (req, res) => {
  try {
    const tokenId = req.params.id;
    const [token, permissions] = await Promise.all([
      poolQueryToken(tokenId),
      ApiPermission.findAllByTokenId(tokenId)
    ]);

    if (!token || token.developer_user_id !== req.session.user.id) {
       return res.render("error", { message: "Unauthorized access to permissions." });
    }

    res.render("developer/permissions", { token, permissions });
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

exports.showAddPermission = async (req, res) => {
  try {
    const tokenId = req.params.id;
    const token = await poolQueryToken(tokenId);

    if (!token || token.developer_user_id !== req.session.user.id) {
       return res.render("error", { message: "Unauthorized access." });
    }

    res.render("developer/add-permission", { csrfToken: req.csrfToken(), token });
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

exports.addPermission = async (req, res) => {
  try {
    const tokenId = req.params.id;
    const { permission } = req.body;
    const token = await poolQueryToken(tokenId);

    if (!token || token.developer_user_id !== req.session.user.id) {
       return res.render("error", { message: "Unauthorized access." });
    }

    await ApiPermission.create(tokenId, permission);
    
    res.message("Permission added successfully.");
    res.redirect("/developer/api-keys/permissions/" + tokenId);
  } catch (error) {
    res.render("error", { message: error.message });
  }
};

// Helper for quick fix or update model
async function poolQueryToken(id) {
    const pool = require("../config/db");
    const [rows] = await pool.query("SELECT * FROM api_tokens WHERE id = ?", [id]);
    return rows[0];
}
