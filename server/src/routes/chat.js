import express from "express";
import { getChats, getChatMessages, sendMessage } from "../controllers/chatController.js";

const router = express.Router();

router.get("/", getChats);                 // get all chats of a user
router.get("/:chatId", getChatMessages);   // get messages of a chat
router.post("/message", sendMessage);      // send message

export default router;
