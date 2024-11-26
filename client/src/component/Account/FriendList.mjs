import React, { useState, useEffect } from "react";
import axios from "axios";
import "./FriendList.css";
import {getSocket} from "../socket.mjs";

const FriendList = () => {
    const [friends, setFriends] = useState([]);
    const [loading, setLoading] = useState(true);
    const socket = getSocket();
    const [error, setError] = useState("");

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    useEffect(() => {
        fetchFriends();
    }, []);

    const fetchFriends = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/friends`, { withCredentials: true });
            setFriends(response.data.data);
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
                            <img src={friend.avatar} alt={`${friend.userName}'s avatar`} className="avatar_firend" />
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FriendList;
