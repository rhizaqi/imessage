const express = require("express");
const connectDB = require("../lib/db");
const dotenv = require("dotenv").config();
const { clerkMiddleware } = require("@clerk/express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT_BE;
const FRONTEND_URL = process.env.FRONTEND_URL;

app.use(express.json());
app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(clerkMiddleware());

app.get("/", (req, res) => {
  res.send("Hello World!, iam testing imessage again");
});

app.listen(PORT, () => {
  connectDB();
  console.log(`IMESSAGE web app listening on port: ${PORT} ✨`);
});

// node --watch src/index.js
