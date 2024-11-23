import React, { useEffect, useState, useRef } from 'react';
import './StockTrade.css';
import axios from 'axios';

const StockTrade = ({ symbol }) => {
    const [price, setPrice] = useState(null);
    const [error, setError] = useState(null);
    const FINNHUB_API_KEY = process.env.REACT_APP_FINNHUB_API_KEY;
    const wsRef = useRef(null); // Ref to persist WebSocket instance
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    useEffect(() => {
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

        // WebSocket initialization
        if (!wsRef.current || wsRef.current.readyState === WebSocket.CLOSED) {
            wsRef.current = new WebSocket(`wss://ws.finnhub.io?token=${FINNHUB_API_KEY}`);

            wsRef.current.addEventListener('open', () => {
                console.log('WebSocket connection opened.');
                // Subscribe to the symbol
                wsRef.current.send(JSON.stringify({ type: 'subscribe', symbol }));
            });

            wsRef.current.addEventListener('message', (event) => {
                const response = JSON.parse(event.data);
                if (response.type === 'trade' && response.data[0]?.s === symbol) {
                    setPrice(response.data[0].p);
                }
            });

            wsRef.current.addEventListener('error', (e) => {
                console.error('WebSocket error:', e);
                setError('WebSocket error occurred');
            });

            wsRef.current.addEventListener('close', () => {
                console.log('WebSocket connection closed.');
            });
        } else if (wsRef.current.readyState === WebSocket.OPEN) {
            // Resubscribe to the new symbol if WebSocket is already open
            wsRef.current.send(JSON.stringify({ type: 'subscribe', symbol }));
        }

        // Cleanup and unsubscribe
        return () => {
            if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                wsRef.current.send(JSON.stringify({ type: 'unsubscribe', symbol }));
                console.log(`Unsubscribed from: ${symbol}`);
            }
        };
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
