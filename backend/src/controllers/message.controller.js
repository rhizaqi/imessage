const User = require("../models/user.model.js");
const Message = require("../models/message.model.js");

async function getUserForSidebar(req, res, next) {
  try {
    const loggedInUserId = req.user._id;

    const filteredUsers = await User.find({
      _id: { $ne: loggedInUserId },
    }).select("-clerkId");

    res.status(200).json(filteredUsers);
  } catch (error) {
    console.error("Error in getUserForSidebar");
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function getYourConversationsForSidebar(req, res, next) {
  try {
    const loggedInUserId = req.user._id;

    const conversations = await Message.aggregate([
      //this to keep the message that i sent or received only.
      {
        $match: {
          $or: [{ senderId: loggedInUserId }, { receiverId: loggedInUserId }],
        },
      },
      //the partner is the other person on the message
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ["$senderId", loggedInUserId] },
              "$receiverId",
              "$senderId",
            ],
          },
        },
        lastMessageAt: { $max: "$createdAt" },
      },
      // put the most recent conversation at top
      {
        $sort: { lastMessageAt: -1 },
      },
      // Look up each partners user profile (come back as an array)
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      // pull profile out of array and make it document
      {
        $replaceRoot: { newRoot: { $first: "$user" } },
      },
      // hide the private clerkId field from the result
      {
        $project: { clerkID: 0 },
      },
    ]);

    res.status(200).json(conversations);
  } catch (error) {
    console.error("Error in getYourConversationsForSidebar", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function getMessages(req, res, next) {
  try {
  } catch (error) {
    console.error("Error in getMessages", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

module.exports = {
  getUserForSidebar,
  getYourConversationsForSidebar,
  getMessages,
};
