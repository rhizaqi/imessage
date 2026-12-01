const express = require("express");
const app = express();

const dotenv = require("dotenv").config();

const PORT = process.env.PORT;

app.get("/", (req, res) => {
  res.send("Hello World!, iam testing imessage again");
});

app.listen(PORT, () => {
  console.log(`IMESSAGE web app listening on port: ${PORT} ✨`);
});

// node --watch src/index.js
