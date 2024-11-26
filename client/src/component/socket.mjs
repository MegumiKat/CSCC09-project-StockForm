import {io} from 'socket.io-client';

let socket = null;

export const connectSocket = (baseUrl) => {
    console.log("Connecting to Socket.IO server at:", baseUrl); // Add this log
    if (!socket) {
        socket = io(baseUrl, {
            withCredentials: true, // Pass cookies for session
        });

        socket.on("connect", () => {
            console.log("Socket connected:", socket.id); // Verify connection
        });

        socket.on("connect_error", (err) => {
            console.error("Socket connection error:", err.message);
        });
    }
    return socket;
};

export const getSocket = () => {
    if(!socket){
        console.error('Socket connection not established');
    }
    return socket;
};

