const express = require("express");
const router = express.Router();

const protectRoute = require("../middleware/auth.middleware");
const {
  getUserForSidebar,
  getYourConversationsForSidebar,
  getMessages,
} = require("../controllers/message.controller");

router.get("/users", protectRoute, getUserForSidebar);
router.get("/conversations", protectRoute, getYourConversationsForSidebar);
router.get("/:id", protectRoute, getMessages);

module.exports = router;
