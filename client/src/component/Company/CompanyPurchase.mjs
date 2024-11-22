// CompanyPurchase.mjs

import React, { useState } from 'react';
import axios from 'axios';
import './CompanyPurchase.css';
import { useParams } from 'react-router-dom';

const CompanyPurchase = () => {
    const { symbol } = useParams(); // Retrieve the stock symbol from URL
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(false);
    const [favouriteLoading, setFavouriteLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [favouriteMessage, setFavouriteMessage] = useState('');
    const [error, setError] = useState('');
    const [favouriteError, setFavouriteError] = useState('');

    // Access API base URL from environment variables
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL; 

    // Function to handle adding to favourites
    const handleAddToFavourites = async () => {
        setFavouriteLoading(true);
        setFavouriteError('');
        setFavouriteMessage('');

        try {
            // Replace with your actual backend endpoint for adding to favourites
            const response = await axios.post(`${API_BASE_URL}/user/favourites`, {
                symbol: symbol.trim().toUpperCase(),
            }, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`, // Assuming JWT is stored in localStorage
                },
            });

            setFavouriteMessage('Added to favourites successfully!');
            setFavouriteLoading(false);
        } catch (err) {
            console.error('Error adding to favourites:', err);
            if (err.response && err.response.data && err.response.data.error) {
                setFavouriteError(err.response.data.error);
            } else {
                setFavouriteError('Failed to add to favourites.');
            }
            setFavouriteLoading(false);
        }
    };

    // Function to handle purchasing
    const handleBuyNow = async () => {
        setLoading(true);
        setError('');
        setSuccessMessage('');

        try {
            // Replace with your actual backend endpoint for purchasing
            const response = await axios.post(`${API_BASE_URL}/purchase`, {
                symbol: symbol.trim().toUpperCase(),
                quantity: quantity,
            }, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`, // Assuming JWT is stored in localStorage
                },
            });

            setSuccessMessage('Purchase successful!');
            setLoading(false);
        } catch (err) {
            console.error('Error during purchase:', err);
            if (err.response && err.response.data && err.response.data.error) {
                setError(err.response.data.error);
            } else {
                setError('Failed to complete purchase.');
            }
            setLoading(false);
        }
    };

    return (
        <div className="company-purchase-container">
            <h2>Purchase {symbol.toUpperCase()}</h2>

            {/* Purchase Form */}
            <div className="purchase-form">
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

            {/* Purchase Buttons */}
            <div className="purchase-buttons">
                <button 
                    onClick={handleAddToFavourites} 
                    className="favourite-button"
                    disabled={favouriteLoading}
                >
                    {favouriteLoading ? 'Adding...' : 'Add to Favourites'}
                </button>
                <button 
                    onClick={handleBuyNow} 
                    className="buy-button"
                    disabled={loading}
                >
                    {loading ? 'Processing...' : 'Buy Now'}
                </button>
            </div>

            {/* Success and Error Messages */}
            {successMessage && <p className="success-message">{successMessage}</p>}
            {error && <p className="error-message">{error}</p>}
            {favouriteMessage && <p className="success-message">{favouriteMessage}</p>}
            {favouriteError && <p className="error-message">{favouriteError}</p>}
        </div>
    );
};

export default CompanyPurchase;
