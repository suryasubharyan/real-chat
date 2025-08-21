import mongoose from "mongoose";

const messageSchema = mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  text: String,
  createdAt: { type: Date, default: Date.now }
});

const chatSchema = mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  messages: [messageSchema],
  updatedAt: { type: Date, default: Date.now }
});

// ✅ Prevent OverwriteModelError
const Chat = mongoose.models.Chat || mongoose.model("Chat", chatSchema);

export default Chat;
