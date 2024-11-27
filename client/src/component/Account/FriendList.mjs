import React, { useState, useEffect } from "react";
import axios from "axios";
import "./FriendList.css";
import { useSocket } from "../SocketContext.mjs";

const FriendList = () => {
    const [friends, setFriends] = useState([]); // To store friend details
    const [statuses, setStatuses] = useState({}); // To store online/offline statuses
    const [loading, setLoading] = useState(true); // Loading state
    const [error, setError] = useState(""); // Error state
    const socket = useSocket(); // Socket instance from context

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    useEffect(() => {
        fetchFriends();

        // Listen for real-time status updates
        if (socket) {
            socket.on("user_status", ({ username, status }) => {
                console.log("Real-time status update received:", { username, status });
                setStatuses((prevStatuses) => ({
                    ...prevStatuses,
                    [username]: status,
                }));
            });
        }

        // Clean up socket listeners on unmount
        return () => {
            if (socket) {
                socket.off("user_status");
            }
        };
    }, [socket]);

    const fetchFriends = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/friends`, { withCredentials: true });
            const friendData = response.data.data;

            // Set friend details
            setFriends(friendData);

            // Extract and set statuses from the response
            const initialStatuses = friendData.reduce((acc, friend) => {
                acc[friend.email] = friend.status === "online" ? "online" : "offline";
                return acc;
            }, {});
            setStatuses(initialStatuses);

            setLoading(false);
        } catch (err) {
            console.error("Error fetching friends:", err);
            setError("Failed to load friend list.");
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="friend-list-container"><p>Loading friend list...</p></div>;
    }

    if (error) {
        return (
            <div className="friend-list-container">
                <h2>Error</h2>
                <p>{error}</p>
            </div>
        );
    }

    if (!friends.length) {
        return (
            <div className="friend-list-container">
                <h2>No Friends Found</h2>
            </div>
        );
    }

    return (
        <div className="friend-list-container">
            <div className="friend-display">
                <div className="friend-row header">
                    <span>Index</span>
                    <span>Email</span>
                    <span>Username</span>
                    <span>Avatar</span>
                    <span>Status</span>
                </div>
                {friends.map((friend, index) => (
                    <div key={index} className="friend-row">
                        <span>{index + 1}</span>
                        <span className="email">{friend.email}</span>
                        <span>{friend.userName}</span>
                        <span>
                            <img
                                src={friend.avatar}
                                alt={`${friend.userName}'s avatar`}
                                className="avatar"
                            />
                        </span>
                        <span>
                            <div
                                className={`status-circle ${
                                    statuses[friend.email] === "online" ? "online" : "offline"
                                }`}
                            ></div>
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FriendList;
