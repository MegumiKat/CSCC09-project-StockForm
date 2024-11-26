import React, { useState } from 'react';
import axios from 'axios';
import './CompanySell.css';

const CompanySell = ({ symbol }) => {
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [error, setError] = useState('');

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    const handleSellNow = async () => {
        setLoading(true);
        setError('');
        setSuccessMessage('');

        try {
            const response = await axios.post(`${API_BASE_URL}/stock/sell`, {
                symbol: symbol.trim().toUpperCase(),
                volume: parseFloat(quantity),
            }, {
                withCredentials: true,
            });

            setSuccessMessage('Stock sold successfully!');
            setLoading(false);
        } catch (err) {
            console.error('Error during sell:', err);
            if (err.response && err.response.data && err.response.data.error) {
                setError(err.response.data.error);
            } else {
                setError('Failed to complete the sell.');
            }
            setLoading(false);
        }
    };

    return (
        <div className="company-sell-container">
            <h2>Sell {symbol.toUpperCase()}</h2>

            <div className="sell-form">
                <label htmlFor="quantity">Quantity:</label>
                <input
                    type="number"
                    id="quantity"
                    name="quantity"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                />
            </div>
            <div className="sell-buttons">
                <button
                    onClick={handleSellNow}
                    className="sell-button"
                    disabled={loading}
                >
                    {loading ? 'Processing...' : 'Sell Now'}
                </button>
            </div>

            {successMessage && <p className="success-message">{successMessage}</p>}
            {error && <p className="error-message">{error}</p>}
        </div>
    );
};

export default CompanySell;