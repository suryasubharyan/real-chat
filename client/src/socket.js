// src/socket.js
import { io } from "socket.io-client";

const SERVER = "http://localhost:5000"; // change if deployed
const socket = io(SERVER, {
  transports: ["websocket"],
});

export default socket;
