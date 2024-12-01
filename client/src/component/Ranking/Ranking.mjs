// src/Components/Ranking/Ranking.mjs

import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useSocket } from "../SocketContext.mjs";
import './Ranking.css';

const Ranking = () => {
    const [ranking, setRanking] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const socket = useSocket();
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;
    useEffect(() => {

        if (!socket){
            console.log('ranking socket is not available')
            return;
        }

        fetchRanking();

        // Listen for real-time ranking updates
        socket.on('rankingUpdated', () => {
            fetchRanking();
        });

        // Cleanup listeners on unmount
        return () => {
            socket.off('rankingUpdated');
        };
    }, [socket]);

    const fetchRanking = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/ranking`, {withCredentials: true});
            setRanking(response.data.ranking);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching ranking:', err);
            setError('Failed to load ranking.');
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="ranking-container"><p>Loading ranking...</p></div>;
    }

    if (error) {
        return <div className="ranking-container"><p className="error-message">{error}</p></div>;
    }

    return (
        <div className="ranking-container">
            <h2>User Rankings</h2>
            {ranking.length === 0 ? (
                <p>No users to display.</p>
            ) : (
                <div className="ranking-display">
                    <div className="ranking-row header">
                        <span>Rank</span>
                        <span>Email</span>
                        <span>Username</span>
                        <span>Total Assets</span>
                    </div>
                    {ranking.map((user, index) => (
                        <div key={index} className="ranking-row">
                            <span>{index + 1}</span>
                            <span>{user.email}</span>
                            <span>{user.userName}</span>
                            <span>${user.totalAsset.toLocaleString()}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Ranking;
