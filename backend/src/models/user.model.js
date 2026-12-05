const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    clerkId: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    fullName: {
      type: String,
      required: true,
    },
    profilePict: {
      typeo: String,
      default: "",
    },
  },
  { timestamps: true },
);

// for createdAt and updatedAt
// so it can use to create this user is member since ....

const User = mongoose.model("User", userSchema);

module.exports = User;
