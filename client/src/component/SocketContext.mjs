import React, { createContext, useContext, useEffect, useState } from "react";
import { connectSocket, getSocket } from "./socket.mjs";

// Create the Socket Context
const SocketContext = createContext();

// Provider component to manage the socket connection
export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null); // Store the socket connection
    const socketUrl = process.env.REACT_APP_SOCKET_URL;
    useEffect(() => {
        // Establish the socket connection on mount
        const socketInstance = getSocket();
        if (!socketInstance) {
            const connectedSocket = connectSocket(socketUrl); // Replace with your server URL
            setSocket(connectedSocket);
        } else {
            setSocket(socketInstance);
        }

        return () => {
            if (socket) {
                socket.disconnect(); // Clean up on unmount
                // console.log("Socket disconnected on unmount.");
            }
        };
    }, []);

    return (
        <SocketContext.Provider value={socket}>
            {children}
        </SocketContext.Provider>
    );
};

// Custom hook to access the socket connection
export const useSocket = () => {
    return useContext(SocketContext);
};
