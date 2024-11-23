import React, { useEffect, useState, useRef } from 'react';
import './StockTrade.css';
import axios from 'axios';
const StockTrade = ({ symbol }) => {
    const [price, setPrice] = useState(null);
    const [error, setError] = useState(null);
    const FINNHUB_API_KEY = process.env.REACT_APP_FINNHUB_API_KEY;
    const wsRef = useRef(null); // Ref to persist WebSocket instance across renders
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    useEffect(() => {
        // Initialize WebSocket connection if it doesn't already exist

        const initialPrice = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/stock/quote/?symbol=${symbol}`);
                setPrice(response.data.c);
            } catch (error) {
                console.error('Error fetching data:', error);
                setError(error.message);
            }
        };

        initialPrice();

        if (!wsRef.current) {
            wsRef.current = new WebSocket(`wss://ws.finnhub.io?token=${FINNHUB_API_KEY}`);

            wsRef.current.addEventListener('open', () => {
                console.log('WebSocket connection opened.');
            });

            wsRef.current.addEventListener('message', (event) => {
                const response = JSON.parse(event.data);
                if (response.type === 'trade') {
                    setPrice(response.data[0].p); // Update the price
                } else if (response.type === 'error') {
                    setError(response.message);
                }
            });

            wsRef.current.addEventListener('error', (e) => {
                console.error('WebSocket error:', e);
                setError('Failed to connect to WebSocket');
            });

            wsRef.current.addEventListener('close', () => {
                console.log('WebSocket connection closed.');
            });
        }

        // Subscribe to the current symbol
        const subscribeToSymbol = () => {
            if (wsRef.current.readyState === WebSocket.OPEN) {
                wsRef.current.send(JSON.stringify({ type: 'subscribe', symbol }));
            } else {
                wsRef.current.addEventListener('open', () => {
                    wsRef.current.send(JSON.stringify({ type: 'subscribe', symbol }));
                });
            }
        };

        // Unsubscribe from the previous symbol when the component unmounts or symbol changes
        const unsubscribeFromSymbol = (oldSymbol) => {
            if (wsRef.current.readyState === WebSocket.OPEN) {
                wsRef.current.send(JSON.stringify({ type: 'unsubscribe', symbol: oldSymbol }));
                console.log(`Unsubscribed from: ${oldSymbol}`);
            }
        };

        // Subscribe to the new symbol
        subscribeToSymbol();

        return () => {
            unsubscribeFromSymbol(symbol); // Cleanup when the component unmounts or symbol changes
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