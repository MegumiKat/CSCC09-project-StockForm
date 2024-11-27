import React, { useState } from 'react';
import axios from 'axios';
import './CompanyPurchase.css';
import ToastNotification, { notifySuccess, notifyError } from '../ToastNotification/ToastNotification.js';

const CompanyPurchase = ({ symbol }) => {
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(false);
    const [favouriteLoading, setFavouriteLoading] = useState(false);

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    // Function to handle adding to favourites
    const handleAddToFavourites = async () => {
        setFavouriteLoading(true);

        try {
            const response = await axios.post(
                `${API_BASE_URL}/stock/favourites`,
                { symbol: symbol.trim().toUpperCase() },
                { withCredentials: true }
            );
            notifySuccess('Added to favourites successfully!');
        } catch (err) {
            console.error('Error adding to favourites:', err);
            if (err.response && err.response.data && err.response.data.error) {
                notifyError(err.response.data.error);
            } else {
                notifyError('Failed to add to favourites.');
            }
        } finally {
            setFavouriteLoading(false);
        }
    };

    // Function to handle purchasing
    const handleBuyNow = async () => {
        setLoading(true);

        try {
            const response = await axios.post(
                `${API_BASE_URL}/stock/purchase`,
                {
                    symbol: symbol.trim().toUpperCase(),
                    volume: parseFloat(quantity),
                },
                { withCredentials: true }
            );
            notifySuccess('Purchase successful!');
        } catch (err) {
            console.error('Error during purchase:', err);
            if (err.response && err.response.data && err.response.data.error) {
                notifyError(err.response.data.error);
            } else {
                notifyError('Failed to complete purchase.');
            }
        } finally {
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

            <ToastNotification />
        </div>
    );
};

export default CompanyPurchase;