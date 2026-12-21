const Message = require("../models/message.model.js");
const user = require("../models/user.model.js");

async function getUserForSidebar(req, res, next) {
  try {
    const loggedInUserId = req.user._id;

    const filteredUser = await User.find({
      _id: { $ne: loggedInUserId },
    }).select("-clerkId");

    res.status(200).json(filteredUser);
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
          $cond: [
            { $eq: ["$senderId", loggedInUserId] },
            "$receiverId",
            "$senderId",
          ],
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
        $replaceRoot: { newRoot: { $first: "user" } },
      },
      // hide the private clerkId field from the result
      {
        $project: { clerkID: 0 },
      },
    ]);
  } catch (error) {
    console.error("Error in getYourConversationsForSidebar", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

module.exports = { getUserForSidebar, getYourConversationsForSidebar };
