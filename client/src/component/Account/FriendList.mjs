import React, { useState, useEffect } from "react";
import axios from "axios";
import "./FriendList.css";
import { useSocket } from "../SocketContext.mjs";
import Chatting from "../Chatting/Chatting.mjs";

const FriendList = () => {
    const [friends, setFriends] = useState([]); // To store friend details
    const [currentUser, setCurrentUser] = useState(null); // To store current user info
    const [selectedFriend, setSelectedFriend] = useState(null); // To track the selected friend
    const [statuses, setStatuses] = useState({}); // To store online/offline statuses
    const [loading, setLoading] = useState(true); // Loading state
    const [error, setError] = useState(""); // Error state
    const socket = useSocket(); // Socket instance from context

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    useEffect(() => {
        // Fetch current user info
        fetchCurrentUser();

        // Fetch friends list
        fetchFriends();
    }, []);

    useEffect(() => {
        if (!socket || !currentUser) return;

        // Listen for real-time status updates
        socket.on("user_status", ({ username, status }) => {
            // console.log("Real-time status update received:", { username, status });
            setStatuses((prevStatuses) => ({
                ...prevStatuses,
                [username]: status,
            }));
        });

        // Clean up socket listeners on unmount
        return () => {
            if (socket) {
                socket.off("user_status");
            }
        };
    }, [socket, currentUser]);

    const fetchCurrentUser = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/UserInfo/`, { withCredentials: true });
            const userData = response.data.data;
            setCurrentUser(userData);
        } catch (err) {
            console.error("Error fetching current user info:", err);
            setError("Failed to load user info.");
            setLoading(false);
        }
    };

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

    const handleFriendClick = (friend) => {
        setSelectedFriend(friend);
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
            <div
                className={`friend-display ${selectedFriend ? "open-chat" : ""}`}
            >
                <div className="friend-row header">
                    <span>Index</span>
                    <span>Username</span>
                    <span>Avatar</span>
                    <span>Status</span>
                </div>
                {friends.map((friend, index) => (
                    <div
                        key={index}
                        className={`friend-row ${selectedFriend?.email === friend.email ? "selected" : ""}`}
                        onClick={() => handleFriendClick(friend)}
                    >
                        <span>{index + 1}</span>
                        <span>{friend.userName}</span>
                        <span>
                            <img
                                src={friend.avatar}
                                alt={`${friend.userName}'s avatar`}
                                className="avatar_friend"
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

            <div className={`chat-area ${selectedFriend ? "" : "hidden"}`}>
                {selectedFriend && currentUser && (
                    <Chatting currentUser={currentUser} friend={selectedFriend} />
                )}
            </div>
        </div>
    );
};

export default FriendList;
