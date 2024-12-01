// src/Components/Friends/FriendsPending.mjs

import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useSocket } from "../SocketContext.mjs";
import './FriendsPending.css';

const FriendsPending = () => {
    const [pendingRequests, setPendingRequests] = useState([]);
    const [error, setError] = useState('');
    const socket = useSocket();
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    useEffect(() => {
        fetchPendingRequests();
        if (socket){
            // Listen for new friend requests
        socket.on('friendRequestReceived', (data) => {
            fetchPendingRequests();
            //setPendingRequests(prev => [...prev, { from: data.from, userName: data.fromUserName, status: 'pending' }]);
        });

        // Listen for friend request acceptance
        socket.on('friendRequestAccepted', (data) => {
            setPendingRequests(prev => prev.filter(req => req.from !== data.user));
        });

        // Listen for friend request rejection
        socket.on('friendRequestRejected', (data) => {
            setPendingRequests(prev => prev.filter(req => req.from !== data.user));
        });

        }
        
        // Cleanup
        return () => {
            if(socket){
                socket.off('friendRequestReceived');
                socket.off('friendRequestAccepted');
                socket.off('friendRequestRejected');
            }
            
        };
    }, [socket]);

    const fetchPendingRequests = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/friends/pending`, {withCredentials: true});
            setPendingRequests(response.data.pendingRequests);
        } catch (err) {
            console.error('Error fetching pending friend requests:', err);
            setError('Failed to fetch pending friend requests.');
        }
    };

    const handleAccept = async (fromUsername) => {
        try {
            await axios.post(`${API_BASE_URL}/friends/accept`, { fromUsername }, {withCredentials: true});
            // Remove the accepted request from state
            setPendingRequests(pendingRequests.filter(req => req.from !== fromUsername));
        } catch (err) {
            console.error('Error accepting friend request:', err);
            setError('Failed to accept friend request.');
        }
    };

    const handleReject = async (fromUsername) => {
        try {
            await axios.post(`${API_BASE_URL}/friends/reject`, { fromUsername }, {withCredentials: true});
            // Remove the rejected request from state
            setPendingRequests(pendingRequests.filter(req => req.from !== fromUsername));
        } catch (err) {
            console.error('Error rejecting friend request:', err);
            setError('Failed to reject friend request.');
        }
    };

    return (
        <div className="friends-pending-container">
            <h2>Pending Friend Requests</h2>
            {error && <p className="error-message">{error}</p>}
            {pendingRequests.length === 0 ? (
                <p>No pending friend requests.</p>
            ) : (
                <ul className="pending-list">
                    {pendingRequests.map((req, index) => (
                        <li key={index} className="pending-item">
                            <span>{req.userName || req.from}</span>
                            <div className="pending-actions">
                                <button onClick={() => handleAccept(req.from)} className="accept-button">Accept</button>
                                <button onClick={() => handleReject(req.from)} className="reject-button">Reject</button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default FriendsPending;
