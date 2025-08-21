// src/components/Register.jsx
import React, { useState } from "react";
import { register } from "../api/index";

export default function Register({ onRegisterSuccess, switchToLogin }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await register({ username, email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("userId", res.data._id);
      localStorage.setItem("username", res.data.username);
      onRegisterSuccess(res.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      height:"100vh", display:"flex", alignItems:"center", justifyContent:"center",
      background:"linear-gradient(135deg,#0f2027,#203a43,#2c5364)"
    }}>
      <form onSubmit={handleSubmit} style={{
        background:"#111b21", padding:40, borderRadius:12, width:360,
        display:"flex", flexDirection:"column", gap:20, boxShadow:"0 4px 12px rgba(0,0,0,0.5)"
      }}>
        <h2 style={{color:"white", textAlign:"center"}}>Register</h2>
        {error && <div style={{color:"#ef4444", fontSize:14, textAlign:"center"}}>{error}</div>}
        <input
          placeholder="Username"
          value={username}
          onChange={e=>setUsername(e.target.value)}
          style={{
            padding:"10px 14px", borderRadius:8, border:"none", outline:"none",
            background:"#0b1115", color:"white"
          }}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e=>setEmail(e.target.value)}
          style={{
            padding:"10px 14px", borderRadius:8, border:"none", outline:"none",
            background:"#0b1115", color:"white"
          }}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e=>setPassword(e.target.value)}
          style={{
            padding:"10px 14px", borderRadius:8, border:"none", outline:"none",
            background:"#0b1115", color:"white"
          }}
          required
        />
        <button type="submit" disabled={loading} style={{
          padding:"10px 14px", borderRadius:8, border:"none",
          background:"#2563EB", color:"white", fontWeight:700, cursor:"pointer"
        }}>
          {loading ? "Registering..." : "Register"}
        </button>
        <div style={{textAlign:"center", color:"#9CA3AF", fontSize:13}}>
          Already have an account?{" "}
          <span onClick={switchToLogin} style={{color:"#0ea5a3", cursor:"pointer"}}>
            Login
          </span>
        </div>
      </form>
    </div>
  )
}
