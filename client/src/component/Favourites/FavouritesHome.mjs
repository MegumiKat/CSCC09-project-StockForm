// src/components/Home.js

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import GridForCards from '../Home/GridForCards.js';
import '../Home/Home.css';
function Home() {
    const [stocks, setStocks] = useState([]);
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;
    useEffect(() => {
        async function fetchStocks() {
            try {
                const response = await axios.get(`${API_BASE_URL}/stock/favourites`, { withCredentials: true });
                console.log("Fetched stocks:", response.data.data);
                setStocks(response.data.data);
            } catch (error) {
                console.error('Error fetching stocks:', error);
            }
        }
        fetchStocks();
    }, []);

    return (
        <div className="home">
            <h2 className="title">Favourite Page</h2>
            <GridForCards items={stocks} />
        </div>
    );
}

export default Home;