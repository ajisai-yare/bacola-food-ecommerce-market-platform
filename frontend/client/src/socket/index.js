// src/socket/index.js
import { io } from "socket.io-client";

let socket = null;

// initSocket: gọi sau khi user đã login (token đã có)
export const initSocket = (token) => {
    if (socket) return socket;


    console.log("Initializing socket with token:", token);
    const URL = import.meta.env.VITE_DEVELOPMENT_BACKEND_URL;

    socket = io(URL, {
        transports: ["websocket"],
        withCredentials: true,
        auth: {
            token: token,
        }
    });

    // optional global listeners
    socket.on("connect_error", (err) => {
        console.warn("Socket connect_error:", err.message);
    });

    socket.on("disconnect", (reason) => {
        // nếu want: handle reconnect or cleanup
        console.log("Socket disconnected:", reason);
    });

    return socket;
};

// getSocket: trả về instance (có thể null nếu chưa init)
export const getSocket = () => socket;

// helper: disconnect socket (khi logout)
export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};
