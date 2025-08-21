import React, { useState } from "react";
import { searchUsers } from "../api";

export default function UserSearch({ onSelectUser }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await searchUsers(query.trim());
      setResults(res.data || []);
    } catch (err) {
      console.error(err);
      setResults([]);
    }
    setLoading(false);
  };

  return (
    <div style={{ padding:16, borderBottom:"1px solid #172329" }}>
      <input
        type="text"
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Search user by email or username"
        style={{ width:"100%", padding:"10px 14px", borderRadius:20, border:"none",
          outline:"none", background:"#021014", color:"white", marginBottom:10 }}
        onKeyDown={e => e.key === "Enter" && handleSearch()}
      />
      <button onClick={handleSearch} style={{
        padding:"8px 12px", borderRadius:12, border:"none", background:"#2563EB",
        color:"white", cursor:"pointer", fontWeight:700
      }}>Search</button>

      <div style={{ marginTop:12 }}>
  {loading ? (
    <div>Loading...</div>
  ) : (
    Array.isArray(results) && results.length > 0 ? (
      results.map(u => (
        <div key={u._id} onClick={() => onSelectUser(u)}
             style={{ padding:10, cursor:"pointer", borderBottom:"1px solid #111" }}>
          <div style={{ fontWeight:700 }}>{u.username || u.name}</div>
          <div style={{ fontSize:12, color:"#9CA3AF" }}>{u.email}</div>
        </div>
      ))
    ) : (
      <div style={{ color:"#9CA3AF", fontSize:12 }}>No users found</div>
    )
  )}
</div>

    </div>
  );
}
