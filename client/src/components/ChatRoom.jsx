// src/components/ChatRoom.jsx
import React, { useEffect, useRef, useState } from "react";
import socket from "../socket";
import axios from "axios";

export default function ChatRoom({ chat, userId }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const scrollRef = useRef();

  useEffect(()=>{
    if(!chat) return;
    // fetch chat messages from backend
    axios.get(`http://localhost:5000/api/chats/${chat._id || chat.id}`)
      .then(res=>{
        // backend may return chat object or messages; handle both
        const data = res.data;
        if (Array.isArray(data)) setMessages(data);
        else if (Array.isArray(data.messages)) setMessages(data.messages);
        else if (Array.isArray(data.chat?.messages)) setMessages(data.chat.messages);
        else setMessages([]);
      })
      .catch(err=> {
        console.error("Fetch chat messages error:", err);
        setMessages([]);
      });

    // join socket room
    socket.emit("joinChat", chat._id || chat.id);

    // listen newMessage
    socket.on("newMessage", (msg) => {
      if ((msg.chatId === (chat._id || chat.id)) || (!msg.chatId && msg.chat === (chat._id || chat.id))) {
        setMessages(prev => [...prev, msg]);
      }
    });

    return ()=> socket.off("newMessage");
  }, [chat]);

  useEffect(()=>{
    // auto scroll
    if(scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const sendMessage = () => {
    if(!text.trim() || !chat) return;
    const payload = {
      chatId: chat._id || chat.id,
      senderId: userId,
      text: text.trim()
    };

    // optimistic UI
    setMessages(prev => [...prev, { ...payload, createdAt: new Date().toISOString() }]);
    setText("");

    // emit to socket (server will save & broadcast)
    socket.emit("sendMessage", payload);

    // fallback: POST to API (optional, server already saves via socket handler)
    // axios.post("http://localhost:5000/api/chats/message", payload).catch(()=>{});
  };

  if(!chat) {
    return (
      <div style={{flex:1, display:"flex", alignItems:"center", justifyContent:"center", color:"#9CA3AF"}}>
        Select a chat to start messaging
      </div>
    );
  }

  return (
    <div style={{flex:1, display:"flex", flexDirection:"column", background: "linear-gradient(180deg,#0b141a,#061018)"}}>
      {/* header */}
      <div style={{ padding:14, borderBottom:"1px solid #172329", display:"flex", alignItems:"center", gap:12, background:"#071014" }}>
        <div style={{ width:44, height:44, borderRadius:22, background:"#2563EB", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700 }}>
          {(chat.name||"U").slice(0,1).toUpperCase()}
        </div>
        <div style={{flex:1}}>
          <div style={{fontSize:15, fontWeight:700}}>{chat.name || "Unknown"}</div>
          <div style={{fontSize:12, color:"#89a3a0"}}>last seen recently</div>
        </div>
      </div>

      {/* messages */}
      <div ref={scrollRef} style={{ flex:1, overflowY:"auto", padding:16, display:"flex", flexDirection:"column", gap:12 }}>
        {(messages || []).map((m, i) => {
          const mine = String(m.sender || m.senderId) === String(userId);
          return (
            <div key={i} style={{ display:"flex", justifyContent: mine ? "flex-end": "flex-start" }}>
              <div style={{
                padding:"10px 14px",
                borderRadius:16,
                maxWidth:"70%",
                background: mine ? "#0ea5a3" : "#1f2933",
                color:"white",
                boxShadow:"0 2px 6px rgba(0,0,0,0.4)"
              }}>
                <div style={{fontSize:14, marginBottom:6}}>{m.text}</div>
                <div style={{fontSize:11, color:"#d1f5ef", textAlign:"right"}}>{new Date(m.createdAt || Date.now()).toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"})}</div>
              </div>
            </div>
          )
        })}
      </div>

      {/* input */}
      <div style={{ padding:12, borderTop:"1px solid #172329", display:"flex", gap:10, alignItems:"center", background:"#071014" }}>
        <input
          value={text}
          onChange={(e)=>setText(e.target.value)}
          onKeyDown={(e)=> e.key === "Enter" && sendMessage()}
          placeholder="Type a message..."
          style={{
            flex:1, padding:"10px 14px", borderRadius:20, border:"none", outline:"none", background:"#021014", color:"white"
          }}
        />
        <button onClick={sendMessage} style={{
          padding:"10px 14px", borderRadius:12, border:"none", background:"#2563EB", color:"white", cursor:"pointer", fontWeight:700
        }}>➤</button>
      </div>
    </div>
  )
}
