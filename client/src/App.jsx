import React, { useState } from "react";
import Login from "./auth/login";
import Register from "./auth/Signup";
import ChatApp from "./components/ChatApp";

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("login"); // 'login' | 'register' | 'chat'

  const handleLoginSuccess = (data) => {
    setUser(data);
    setPage("chat");
  };

  const handleRegisterSuccess = (data) => {
    setUser(data);
    setPage("chat");
  };

  if (page === "login") {
    return <Login onLoginSuccess={handleLoginSuccess} switchToRegister={()=>setPage("register")} />;
  }
  if (page === "register") {
    return <Register onRegisterSuccess={handleRegisterSuccess} switchToLogin={()=>setPage("login")} />;
  }
  if (page === "chat" && user) {
    return <ChatApp userId={user._id} />;
  }

  return null;
}
