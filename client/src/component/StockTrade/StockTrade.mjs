import React, { useEffect, useState, useRef } from 'react';
import './StockTrade.css';
import axios from 'axios';

const StockTrade = ({ symbol }) => {
    const [price, setPrice] = useState(null);
    const [error, setError] = useState(null);
    const wsRef = useRef(null); // Ref to persist WebSocket instance
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;
    const API_WS_URL = process.env.REACT_APP_WS_URL;

    useEffect(() => {
        if (!symbol) return;
        const initialPrice = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/stock/quote/?symbol=${symbol}`, { withCredentials: true });
                setPrice(response.data.c);
            } catch (error) {
                console.error('Error fetching initial price:', error);
                setError('Failed to fetch initial price');
            }
        };

        initialPrice();

    }, [symbol]); // Effect re-runs when `symbol` changes

    return (
        <div className="stock-trade">
            <h2>{symbol}</h2>
            {error ? (
                <p className="error">{error}</p>
            ) : (
                <p>Current Price: {price !== null ? `$${price}` : 'Loading...'}</p>
            )}
        </div>
    );
};

export default StockTrade;
