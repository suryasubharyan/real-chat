import React, { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import ChatRoom from "./ChatRoom";
import RandomChat from "./RandomChat";
import socket from "../socket";
import axios from "axios";

export default function ChatApp({ userId }) {
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [modeRandom, setModeRandom] = useState(null);

  useEffect(() => {
    axios.get("http://localhost:5000/api/chats")
      .then(res => setChats(Array.isArray(res.data) ? res.data : (res.data.chats || [])))
      .catch(() => setChats([
        { _id:"1", name:"Alice", lastMessage:"Hello!", updatedAt:new Date().toISOString() },
        { _id:"2", name:"Bob", lastMessage:"Let's chat", updatedAt:new Date().toISOString() },
      ]));
  }, []);

  useEffect(() => { socket.emit("presence",{ userId }); }, [userId]);

  const handleSelectChat = chat => { setActiveChat(chat); setModeRandom(null); };
  const handleStartRandom = mode => { setModeRandom(mode); setActiveChat(null); socket.emit("findStranger",{mode}); };
  
  const handleExitRandom = () => { setModeRandom(null); socket.emit("leaveStranger"); };
  const handleCreateChat = (newChat) => {
  // if called with a chat object from UserSearch
  if (newChat) {
    setChats(prev => {
      // avoid duplicates
      if (prev.find(c => c._id === newChat._id)) return prev;
      return [newChat, ...prev];
    });
    setActiveChat(newChat);
    return;
  }

  // normal create flow
  const name = prompt("Enter contact name");
  if (!name) return;
  const chat = {
    _id: Date.now().toString(),
    name,
    lastMessage: "",
    updatedAt: new Date().toISOString(),
  };
  setChats(prev => [chat, ...prev]);
  setActiveChat(chat);
};

  return (
    <div style={{ display:"flex", height:"100vh", background:"#071015", color:"white", overflow:"hidden" }}>
      <Sidebar
        chats={chats}
        activeChatId={activeChat?._id || activeChat?.id}
        onSelectChat={handleSelectChat}
        onStartRandom={handleStartRandom}
        onCreateChat={handleCreateChat}
      />
      <div style={{ flex:1, display:"flex", flexDirection:"column", minWidth:0 }}>
        {modeRandom ? 
          <RandomChat mode={modeRandom} onExit={handleExitRandom} /> 
          : <ChatRoom chat={activeChat} userId={userId} />}
      </div>
    </div>
  );
}
