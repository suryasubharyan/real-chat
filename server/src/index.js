import dotenv from "dotenv";
import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import helmet from "helmet";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import chatRoutes from "./routes/chat.js";
import Chat from "./models/chat.js"; // ✅ Important
import userRoutes from "./routes/users.js";
dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(helmet());
app.use(express.json());

// Routes
app.use("/", (req, res) =>  {
    res.send("home page");
})
app.use("/api/auth", authRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/users", userRoutes);
// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);

  // ✅ Join specific chat room
  socket.on("joinChat", (chatId) => {
    socket.join(chatId);
    console.log(`User ${socket.id} joined chat ${chatId}`);
  });

  // ✅ Handle new messages
  socket.on("sendMessage", async ({ chatId, senderId, text }) => {
    try {
      const chat = await Chat.findById(chatId);
      if (!chat) return;

      const newMessage = { sender: senderId, text };
      chat.messages.push(newMessage);
      await chat.save();

      // broadcast only to that chat room
      io.to(chatId).emit("newMessage", {
        chatId,
        senderId,
        text,
        createdAt: new Date(),
      });
    } catch (error) {
      console.error("❌ Error saving message:", error.message);
    }
  });

  socket.on("disconnect", () => {
    console.log("🔴 User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () =>
  console.log(`✅ Server running on http://localhost:${PORT}`)
);
