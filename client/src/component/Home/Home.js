import React, { useState, useEffect } from 'react';
import axios from 'axios';
import GridForCards from "./GridForCards";
import GridForNewsCards from './GridForNewsCards';
import './Home.css';
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";

function Home() {
    const [stocks, setStocks] = useState([]);
    const [news, setNews] = useState([]);
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    useEffect(() => {
        async function fetchStocks() {
            try {
                const response = await axios.get(`${API_BASE_URL}/getStocks`, { withCredentials: true });
                setStocks(response.data.data);
            } catch (error) {
                console.error('Error fetching stocks:', error);
            }
        }

        async function fetchNews() {
            try {
                const response = await axios.get(`${API_BASE_URL}/stock/news`, { withCredentials: true });
                const latestNews = response.data
                    .sort((a, b) => new Date(b.datetime) - new Date(a.datetime))
                    .slice(0, 5);
                // console.log('Latest News:', latestNews);
                setNews(latestNews);
            } catch (error) {
                console.error('Error fetching news:', error);
            }
        }

        fetchStocks();
        fetchNews();
    }, []);

    return (
        <div className="home">
            <h2 className="title">Latest Market News</h2>
            <GridForNewsCards items={news}/>
            <Divider sx={{my: 3, '&::before, &::after': {borderTopStyle: 'dashed'}}}>
                <Typography
                    variant="overline"
                    sx={{color: 'text.secondary', fontWeight: 'fontWeightMedium'}}
                >
                    -----------------------------------------------------------------------------------------------------
                </Typography>
            </Divider>
            <h2 className="title">Stock List Chart</h2>
            <GridForCards items={stocks}/>
        </div>
    );
}

export default Home;