// RecentPurchases.mjs

import React, { useState, useEffect } from 'react';
import axios from 'axios'; 
import './RecentPurchase.css'; 

const RecentPurchases = () => {
    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // CHANGE
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    useEffect(() => {
        fetchPurchases();
    }, []);

    const fetchPurchases = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/account/purchases`);
            setPurchases(response.data);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching recent purchases:', err);
            setError('Failed to load recent purchases.');
            setLoading(false);
        }
    };

    const handleRemovePurchase = async (id) => {
        try {
            await axios.delete(`${API_BASE_URL}/account/purchases/${id}`);
            const updatedPurchases = purchases.filter((purchase) => purchase.id !== id);
            setPurchases(updatedPurchases);
        } catch (err) {
            console.error('Error removing purchase:', err);
            setError('Failed to remove purchase.');
        }
    };

    if (loading) {
        return (
            <div className="recent-purchases-container">
                <p>Loading recent purchases...</p>
                <div className="spinner"></div> 
            </div>
        );
    }

    return (
        <div className="recent-purchases-container">
            <h2>Recent Purchases</h2>
            {error && <p className="error-message">{error}</p>}

            {purchases.length === 0 ? (
                <p>No recent purchases.</p>
            ) : (
                <ul className="purchases-list">
                    {purchases.map((purchase) => (
                        <li key={purchase.id} className="purchase-item">
                            <div className="purchase-details">
                                <span className="purchase-item-name">{purchase.item}</span>
                                <span className="purchase-date">{purchase.date}</span>
                            </div>
                            <div className="purchase-amount">{purchase.amount}</div>
                            <button onClick={() => handleRemovePurchase(purchase.id)} className="remove-button">
                                Remove
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default RecentPurchases;
