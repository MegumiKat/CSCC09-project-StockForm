import { io } from "socket.io-client";

let socket = null;

/**
 * Establish a new Socket.IO connection
 * @param {string} baseUrl - The WebSocket server URL
 */
export const connectSocket = (baseUrl) => {
    if (!socket) {
        // console.log("Connecting to Socket.IO server at:", baseUrl);
        
        // Restore token or session ID from storage if available
        const sessionId = sessionStorage.getItem("socketSessionId");

        socket = io(baseUrl, {
            withCredentials: true,
            reconnection: true,
            reconnectionAttempts: Infinity, // Keep trying to reconnect indefinitely
            timeout: 10000, // Timeout for connection attempts in milliseconds
            auth: { sessionId }, // Send session ID to restore the connection
        });

        // Save session ID when connected
        socket.on("connect", () => {
            // console.log("Socket connected:", socket.id);
            sessionStorage.setItem("socketSessionId", socket.id); // Save the session ID
        });

        // socket.on("connect_error", (err) => {
        //     console.error("Socket connection error:", err.message);
        // });

        socket.on("disconnect", () => {
            // console.log("Socket disconnected.");
            sessionStorage.removeItem("socketSessionId"); // Remove session ID on disconnect
        });
    }
    return socket;
};

/**
 * Get the existing Socket.IO connection instance
 * @returns {Socket | null} - The WebSocket connection instance
 */
export const getSocket = () => {
    if (!socket) {
        return null;
    }
    return socket;
};

/**
 * Disconnect the socket explicitly (e.g., on logout)
 */
export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        // console.log("Socket disconnected.");
        socket = null;
        sessionStorage.removeItem("socketSessionId"); // Clean up session ID
    }
};
