import React, { useEffect, useState, useRef } from 'react';
import './StockTrade.css';
const StockTrade = ({ symbol }) => {
    const [price, setPrice] = useState(null);
    const [error, setError] = useState(null);
    const FINNHUB_API_KEY = "ct0f49pr01qkfpo5n9lgct0f49pr01qkfpo5n9m0";
    const wsRef = useRef(null); // Ref to persist WebSocket instance across renders

    useEffect(() => {
        // Initialize WebSocket connection if it doesn't already exist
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
