import React, { useState } from "react";
import UserSearch from "./UserSearch";

export default function Sidebar({ chats, activeChatId, onSelectChat, onStartRandom, onCreateChat }) {
  const [q, setQ] = useState("");
  const [showUserSearch, setShowUserSearch] = useState(false);

  const filtered = (chats || []).filter(c => (c.name || "").toLowerCase().includes(q.toLowerCase()));

  return (
    <div style={{
      width: 300, minWidth: 300, display:"flex", flexDirection:"column",
      borderRight: "1px solid #2a3942", backgroundColor: "#111b21", color:"white"
    }}>
      {/* Top profile + new chat */}
      <div style={{
        padding: 16, display: "flex", alignItems:"center", justifyContent:"space-between",
        borderBottom:"1px solid #1f2a2f", background:"#0f1416"
      }}>
        <div style={{ display:"flex", gap:12, alignItems:"center" }}>
          <div style={{
            width:44, height:44, borderRadius:22, background:"#2563EB",
            display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700
          }}>U</div>
          <div>
            <div style={{ fontSize:14, fontWeight:700 }}>You</div>
            <div style={{ fontSize:12, color:"#9CA3AF" }}>Online</div>
          </div>
        </div>
        <button onClick={onCreateChat} style={{
          background:"#0ea5a3", border:"none", color:"white", padding:"8px 10px", borderRadius:8, cursor:"pointer"
        }}>＋</button>
      </div>

      {/* Search input */}
      <div style={{ padding:12, borderBottom:"1px solid #1f2a2f", background:"#0b1112" }}>
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search or start new chat"
          style={{
            width:"100%", padding:10, borderRadius:20, border:"none",
            outline:"none", background:"#091218", color:"white", fontSize:14
          }}
          onFocus={() => setShowUserSearch(true)}
        />
      </div>

      {/* UserSearch component */}
      {showUserSearch && (
        <UserSearch onSelectUser={(user) => {
          setShowUserSearch(false);
          // check if chat already exists
          const existing = chats.find(c => c._id === user._id);
          const newChat = existing || { _id: user._id, name: user.name, lastMessage:"", updatedAt:new Date().toISOString() };
          if (!existing) onCreateChat(newChat); // create new chat if not exists
          onSelectChat(newChat);
        }} />
      )}

      {/* Chat list */}
      <div style={{ flex:1, overflowY:"auto" }}>
        {filtered.map(chat => (
          <div key={chat._id || chat.id} onClick={()=>onSelectChat(chat)}
               style={{
                 padding:14, display:"flex", gap:12, alignItems:"center", cursor:"pointer",
                 background: (activeChatId === (chat._id||chat.id)) ? "#172329" : "transparent",
                 borderBottom:"1px solid #0f1618"
               }}>
            <div style={{
              width:44, height:44, borderRadius:22, background:"#082b2b",
              display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, color:"#9EE6D1"
            }}>{(chat.name || "U")[0].toUpperCase()}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:14, fontWeight:600 }}>{chat.name || "Unknown"}</div>
              <div style={{ fontSize:12, color:"#9CA3AF", marginTop:4 }}>
                {chat.lastMessage ? chat.lastMessage.slice(0,36) : "No messages yet"}
              </div>
            </div>
            <div style={{ fontSize:11, color:"#9CA3AF" }}>
              {chat.updatedAt ? new Date(chat.updatedAt).toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"}) : ""}
            </div>
          </div>
        ))}
      </div>

      {/* Random chat buttons */}
      <div style={{ padding:12, borderTop:"1px solid #1f2a2f", background:"#081015" }}>
        <div style={{ marginBottom:10, fontSize:13, color:"#9CA3AF" }}>ENTERTAINMENT</div>
        <div style={{ display:"flex", gap:8 }}>
          <button onClick={() => onStartRandom("video")} style={{
            flex:1, padding:10, borderRadius:8, border:"none", background:"#25D366", color:"#012", cursor:"pointer", fontWeight:700
          }}>🎥 Random Video</button>
          <button onClick={() => onStartRandom("audio")} style={{
            flex:1, padding:10, borderRadius:8, border:"none", background:"#128C7E", color:"white", cursor:"pointer", fontWeight:700
          }}>🎙 Audio</button>
        </div>
      </div>
    </div>
  );
}
