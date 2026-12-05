const mongoose = require("mongoose");

async function connectDB() {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error("MONGO_URI is required");
    }

    const conn = await mongoose.connect(mongoUri);

    console.log("MongoDB is connected", conn.connection.host);

    // console.log(conn, 1234567890);
  } catch (error) {
    console.error("MongoDB connection is error", error.message);
    process.exit(1);
    // 1 means failed and 0 is success
  }
}

module.exports = connectDB;
