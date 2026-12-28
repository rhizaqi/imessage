const User = require("../models/user.model.js");
const Message = require("../models/message.model.js");
const { hasImageKitConfig, uploadChatMedia } = require("../lib/imagekit.js");
const { getReceiverSocketId } = require("../lib/socketio.js");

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
          lastMessageAt: { $max: "$createdAt" },
        },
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
        $project: { clerkId: 0 },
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
    const { id: userToChatId } = req.params;
    const myId = req.user._id;

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: userToChatId },
        { senderId: userToChatId, receiverId: myId },
      ],
    }).sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    console.error("Error in getMessages", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function sendMessages(req, res, next) {
  try {
    const { text } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    let imageUrl;
    let videoUrl;

    if (req.file) {
      if (!hasImageKitConfig()) {
        return res
          .status(500)
          .json({ message: "Media Upload is not configure" });
      }

      const url = await uploadChatMedia(req.file);
      if (req.file.mimetype.startsWith("video/")) videoUrl = url;
      else imageUrl = url;
    }

    const newMessage = new Message({
      senderId,
      receiverId,
      text,
      image: imageUrl,
      video: videoUrl,
    });

    await newMessage.save();
    // todo: realtime with socket.io

    const receiverSocketId = getReceiverSocketId(receiverId);

    // only send message in realtime if user is online
    if (receiverId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.error("Error in sendMessages", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

module.exports = {
  getUserForSidebar,
  getYourConversationsForSidebar,
  getMessages,
  sendMessages,
};
