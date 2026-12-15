const express = require("express");
const router = express.Router();
const checkAuth = require("../controllers/auth.controller.js");

const protectRoute = require("../middleware/auth.middlewate.js");

// /api/auth/check
router.get("/check", protectRoute, checkAuth);

module.exports = router;
