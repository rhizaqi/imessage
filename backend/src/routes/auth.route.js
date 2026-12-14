const express = require("express");
const { checkAuth } = require("../controllers/auth.controller.js");
const router = express.Router();

// /api/auth/check
router.get("/check", checkAuth);

module.exports = router;
