import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './CurrentAsset.css';

const CurrentAssets = () => {
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    useEffect(() => {
        fetchAssets();
    }, []);

    const fetchAssets = async () => {
        try {

            const response = await axios.get(`${API_BASE_URL}/getUserStocks/`, { withCredentials: true });
            const userStocks = response.data.data;

            const updatedAssets = await Promise.all(
                userStocks.map(async (asset) => {
                    try {
                        const symbol = asset.stockCode;
                        const quoteResponse = await axios.get(`${API_BASE_URL}/stock/quote/?symbol=${symbol}`, { withCredentials: true });
                        const currentPrice = quoteResponse.data.c;
                        const profit = currentPrice * asset.volume - asset.totalCost;

                        return { ...asset, currentPrice, currentProfit: profit.toFixed(2) };
                    } catch (err) {
                        console.error(`Error fetching price for ${asset.stockCode}:`, err);
                        return { ...asset, currentPrice: 'N/A', currentProfit: 'Error' };
                    }
                })
            );

            setAssets(updatedAssets);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching current assets:', err);
            setError('Failed to load current assets.');
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="current-assets-container"><p>Loading current assets...</p></div>;
    }

    if (!assets.length) {
        return (
            <div className="asset-container">
                <h2>Assets</h2>
            </div>
        );
    }

    return (
        <div className="current-assets-container">
            <div className="assets-display">
                <div className="asset-row header">
                    <span>Index</span>
                    <span>Stock Code</span>
                    <span>Total Cost</span>
                    <span>Volume</span>
                    <span>Current Price</span>
                    <span>Profit</span>
                </div>
                {assets.map((asset, index) => (
                    <div key={index} className="asset-row">
                        <span>{index + 1}</span>
                        <span className="stock-code">{asset.stockCode}</span>
                        <span>{asset.totalCost}</span>
                        <span>{asset.volume}</span>
                        <span>{asset.currentPrice}</span>
                        <span
                            className={`profit ${
                                parseFloat(asset.currentProfit) > 0 ? 'positive' : 'negative'
                            }`}
                        >
                            {asset.currentProfit}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CurrentAssets;