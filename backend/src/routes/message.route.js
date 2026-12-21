const express = require("express");
const router = express.Router();
const getUserForSidebar = require("../controllers/message.controller");
const protectRoute = require("../middleware/auth.middleware");

router.get("/users", protectRoute, getUserForSidebar);
router.get("/conversations", protectRoute, getYourConversationsForSidebar)

module.exports = router;
