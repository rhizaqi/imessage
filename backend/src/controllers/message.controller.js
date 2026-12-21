module.exports = async function getUserForSidebar(req, res, next) {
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
};
