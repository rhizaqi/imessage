const express = require("express");
const connectDB = require("../lib/db");
const app = express();

const dotenv = require("dotenv").config();
const PORT = process.env.PORT;

app.get("/", (req, res) => {
  res.send("Hello World!, iam testing imessage again");
});

app.listen(PORT, () => {
  connectDB();
  console.log(`IMESSAGE web app listening on port: ${PORT} ✨`);
});

// node --watch src/index.js
