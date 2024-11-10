import React, { useEffect, useState } from 'react';
import './StockTrade.css';
import StockAreaChart from "../StockAreaChart/StockAreaChart.mjs";

const StockQuoteCard = ({ symbol }) => {
    const [price, setPrice] = useState(null);
    const [isUp, setIsUp] = useState(true);

    useEffect(() => {
        const ws = new WebSocket('ws://localhost:5001/realtime');

        ws.onopen = () => {
            console.log('WebSocket connected');
            ws.send(JSON.stringify({ type: 'subscribe', symbol }));
        };

        ws.onmessage = (event) => {
            const message = JSON.parse(event.data);
            console.log('Received message:', message); // Debug log

            if (message.type === 'trade' && message.data.length > 0) {
                const tradeData = message.data[0];
                if (tradeData.s === symbol) {
                    setIsUp(tradeData.p >= price);
                    setPrice(tradeData.p);
                }
            }
        };

        return () => {
            if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ type: 'unsubscribe', symbol }));
            }
            ws.close();
        };
    }, [symbol, price]);

    return (
        <div className={`stock-card ${isUp ? 'up' : 'down'}`}>
            <h3>{symbol}</h3>
            <p>Price: ${price !== null ? price.toFixed(2) : 'Loading...'}</p>
            <p className="status">{isUp ? '▲' : '▼'}</p>
            < StockAreaChart symbol={symbol} />
        </div>
    );
};

export default StockQuoteCard;
