import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api", // backend URL
});

// Add token if logged in
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export const register = (data) => API.post("/auth/register", data);
export const login = (data) => API.post("/auth/login", data);

// Chat
export const getChats = () => API.get("/chats");
export const sendMessage = (data) => API.post("/chats/message", data);

// User search
export const searchUsers = (query) => API.get(`/users/search?q=${query}`);