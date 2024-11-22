import React, { useEffect, useState } from 'react';

const StockTrade = () => {
    const [trades, setTrades] = useState([]);

  useEffect(() => {
    const ws = new WebSocket('wss://localhost:5001/stocks'); // Connect to your backend

    ws.onopen = () => {
      console.log('WebSocket connected');
      // Example: Subscribe to Binance BTC/USDT trades
      ws.send(JSON.stringify({ action: 'subscribe', symbol: 'BINANCE:BTCUSDT' }));
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);

      if (message.type === 'trade' && message.data) {
        // Append new trades to the list
        setTrades((prev) => [...message.data, ...prev]);
      }
    };

    ws.onclose = () => {
      console.log('WebSocket closed');
    };

    ws.onerror = (err) => {
      console.error('WebSocket error:', err);
    };

  }, []);

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  return (
    <div className="container">
      <h2>Real-Time Trades</h2>
      <ul>
        {trades.map((trade, index) => (
          <li key={index}>
            <span className="stock-symbol">{trade.s}</span> — 
            <span className="stock-price">${trade.p.toFixed(2)}</span> — 
            <span className="volume">Volume: {trade.v}</span> — 
            <span className="time">{formatTime(trade.t)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default StockTrade;
