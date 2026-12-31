const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const allowedOrigin = process.env.FRONTEND_URL || "http://localhost:5173";

const io = new Server(server, { cors: { origin: [allowedOrigin] } });

function getReceiverSocketId(userId) {
  return userShocketMap[userId];
}
// online users map = {userId: socketId}
const userShocketMap = {};

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;

  if (userId) userShocketMap[userId] = socket.id;

  // io.emit() sends event to everyone - broadcast
  io.emit("getOnlineUsers", Object.keys(userShocketMap));

  // socket.on is used to listen for events
  socket.on("disconnect", () => {
    if (userId) delete userShocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userShocketMap));
  });
});

module.exports = { app, server, io, getReceiverSocketId };
