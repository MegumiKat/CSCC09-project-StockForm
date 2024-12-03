// src/components/Home.js

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import GridForCards from '../Home/GridForCards.js';
import '../Home/Home.css';
import Card from '../Home/Card.js';
import './Favourites.css';
function FavouriteHome() {
    const [stocks, setStocks] = useState([]);
    const [stockSymbol, setStockSymbol] = useState('');
    const [showChart, setShowChart] = useState(false);
    const [selectedStock, setSelectedStock] = useState(null);
    const [error, setError] = useState(''); 

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;
    useEffect(() => {
        async function fetchStocks() {
            try {
                const response = await axios.get(`${API_BASE_URL}/stock/favourites`, { withCredentials: true });
                // console.log("Fetched stocks:", response.data.data);
                setStocks(response.data.data);
            } catch (error) {
                console.error('Error fetching stocks:', error);
            }
        }
        fetchStocks();
    }, []);

    const handleShowChart = async () => {
        if (!stockSymbol.trim()) {
            setError('Please enter a stock symbol.');
            return;
        }
    
        try {
            const response = await axios.get(`${API_BASE_URL}/stock/favourites/checkSymbol/${stockSymbol}`, { withCredentials: true });
            if (response.data.exists) {
                const stockData = await axios.get(`${API_BASE_URL}/stock/quote`, {
                    params: { symbol: stockSymbol },
                    withCredentials: true,
                });
                setSelectedStock(stockData.data);
                setShowChart(true);
                setError('');
            } else {
                setError('Stock symbol not found or invalid.');
                setShowChart(false);
            }
        } catch (error) {
            console.error('Error fetching stock:', error);
            setError('Internal server error. Please try again later.');
            setShowChart(false);
        }
    };

    const handleAddToFavorites = async () => {
        try {
            // Add the favorite stock to the backend
            const response = await axios.post(`${API_BASE_URL}/stock/favourites`, 
                { symbol: stockSymbol }, 
                { withCredentials: true }
            );
    
            // Check the response and add the stock to the local state
            if (response.data && response.data.stock) {
                const isAlreadyInStocks = stocks.some(
                    (stock) => stock.stockCode === response.data.stock.stockCode
                );
    
                if (!isAlreadyInStocks) {
                    setStocks((prev) => [...prev, response.data.stock]);
                }
            }
    
            // Reset UI state
            setStockSymbol('');
            setShowChart(false);
        } catch (error) {
            console.error('Error adding stock to favorites:', error);
        }
    };
    
    const handleDeleteFavorite = async (stockCode) => {
        try {
            // Send DELETE request to the backend
            const response = await axios.delete(`${API_BASE_URL}/stock/favourites/${stockCode}`, { withCredentials: true });
    
            // Check the response and update the local state
            if (response.data && response.data.stockCode) {
                setStocks((prev) => prev.filter((stock) => stock.stockCode !== response.data.stockCode));
            } else {
                console.error('Unexpected response:', response.data);
            }
        } catch (error) {
            console.error('Error deleting stock from favorites:', error);
        }
    };
    

    return (
        <div className="home">
            <h2 className="title">Favourite Page</h2>
            <div className="form-container">
                <input
                    type="text"
                    className="stock-input"
                    placeholder="Enter stock symbol"
                    value={stockSymbol}
                    onChange={(e) => {setStockSymbol(e.target.value); setShowChart(false)}}
                />
                <button className="chart-button" onClick={handleShowChart}>
                    Show Chart
                </button>
            </div>
            {error && <p className="error-message">{error}</p>}
            {showChart && selectedStock && (
                <div className="chart-container">
                    <Card stock={{stockCode: stockSymbol, stockCompanyName: ""}} />
                    <button className="cancel-button" onClick={() => {setShowChart(false); setStockSymbol('')}}>Cancel</button>
                    <button className="add-button" onClick={handleAddToFavorites}>
                        Add to Favorites
                    </button>
                </div>
            )}
            <GridForCards items={stocks} renderCard={(stock) => (
                <Card 
                    key={stock.stockCode}
                    stock={stock} 
                    showCancelButton={true} 
                    onCancel={(stockCode) => {
                        handleDeleteFavorite(stockCode);
                    }} 
        />
    )}/>
        </div>
    );
}

export default FavouriteHome;