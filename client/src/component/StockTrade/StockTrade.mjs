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

        // WebSocket initialization
        

        // Establish WebSocket connection to the backend
        // const wsUrl = `${API_WS_URL}/ws/stock/?symbol=${symbol}`; // Replace with your backend domain
        // wsRef.current = new WebSocket(wsUrl);

        // wsRef.current.onopen = () => {
        //     console.log(`WebSocket connection opened for ${symbol}`);
        // };

        // wsRef.current.onmessage = (event) => {
        //     const data = JSON.parse(event.data);
        //     if (data.price) {
        //         setPrice(data.price);
        //     } else if (data.error) {
        //         setError(data.error);
        //     }
        // };

        // wsRef.current.onerror = (error) => {
        //     console.error('WebSocket error:', error);
        //     setError('WebSocket connection error');
        // };

        // wsRef.current.onclose = () => {
        //     console.log(`WebSocket connection closed for ${symbol}`);
        // };

        // // Cleanup WebSocket connection on component unmount or symbol change
        // return () => {
        //     if (wsRef.current) {
        //         wsRef.current.close();
        //         console.log(`WebSocket connection closed for ${symbol}`);
        //     }
        // };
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
