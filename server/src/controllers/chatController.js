import Chat from "../models/Chat.js";

// Get all chats for a user
export const getChats = async (req, res) => {
  try {
    const userId = req.query.userId;
    const chats = await Chat.find({ participants: userId }).populate("participants", "username");
    res.json(chats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get messages of a chat
export const getChatMessages = async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId).populate("messages.sender", "username");
    if (!chat) return res.status(404).json({ message: "Chat not found" });
    res.json(chat.messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Send message
export const sendMessage = async (req, res) => {
  try {
    const { chatId, senderId, text } = req.body;
    const chat = await Chat.findById(chatId);
    if (!chat) return res.status(404).json({ message: "Chat not found" });

    const msg = { sender: senderId, text };
    chat.messages.push(msg);
    chat.updatedAt = Date.now();
    await chat.save();

    res.json(msg);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
