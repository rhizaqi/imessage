const express = require("express");
const connectDB = require("./lib/db.js");
const dotenv = require("dotenv").config();
const { clerkMiddleware } = require("@clerk/express");
const clerkWebhook = require("./webhooks/clerk.webhook.js");
const authRoutes = require("./routes/auth.route.js");
const messageRoutes = require("./routes/message.route.js");
const cors = require("cors");

const fs = require("fs");
const path = require("path");
const job = require("./lib/cron.js");
const { server, app } = require("./lib/socketio.js");

const PORT = process.env.PORT;
const FRONTEND_URL = process.env.FRONTEND_URL;

const publicDir = path.join(process.cwd(), "public");

// it's important that you dont parse the webhook event data, it should be in the raw format1
app.use(
  "/api/webhooks/clerk",
  express.raw({ type: "application/json" }),
  clerkWebhook,
);

app.use(express.json());
app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(clerkMiddleware());

// app.get("/", (req, res) => {
//   res.send("Hello World!, iam testing imessage again");
// });

app.get("/health", (req, res) => {
  res.status(200).json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

// if the public directory exists, serve the static files
// this is for the production build

if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
  app.get("/{*any}", (req, res, next) => {
    res.sendFile(path.join(publicDir, "index.html"), (err) => next(err));
  });
}

server.listen(PORT, () => {
  connectDB();
  console.log(`IMESSAGE web app listening on port: ${PORT} ✨`);

  if (process.env.NODE_ENV === "production") {
    job.start();
  }
});

// node --watch src/index.js
