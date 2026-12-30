const express = require("express");
const router = express.Router();

const protectRoute = require("../middleware/auth.middleware");
const upload = require("../middleware/upload.middleware");

const {
  getUserForSidebar,
  getYourConversationsForSidebar,
  getMessages,
  sendMessages,
} = require("../controllers/message.controller");

router.use(protectRoute);

router.get("/users", getUserForSidebar);
router.get("/conversations", getYourConversationsForSidebar);
router.get("/:id", getMessages);
router.post("/send/:id", upload.single("media"), sendMessages);

module.exports = router;
