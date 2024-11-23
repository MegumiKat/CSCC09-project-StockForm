// CompanyNews.mjs

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './CompanyNews.css';
import { useParams } from 'react-router-dom';

const CompanyNews = () => {
    const { symbol } = useParams(); // Retrieve the stock symbol from URL
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Base URL of the backend API
    const API_BASE_URL = "http://localhost:5001/api"; 

    const toDate = new Date();
    const fromDate = new Date();
    fromDate.setDate(toDate.getDate() - 30);
    const formattedToDate = toDate.toISOString().split('T')[0];
    const formattedFromDate = fromDate.toISOString().split('T')[0];

    // Mock news data as a fallback
    const mockNews = [
        {
            headline: `${symbol.toUpperCase()} Announces New Product Line`,
            summary: `${symbol.toUpperCase()} has unveiled its latest product line, aiming to expand its market reach.`,
            datetime: 1680451200, // Unix timestamp for example
            url: `https://example.com/${symbol}-new-product`,
        },
        {
            headline: `${symbol.toUpperCase()} Reports Increased Revenue`,
            summary: `${symbol.toUpperCase()} has reported a significant increase in revenue this quarter, surpassing analyst expectations.`,
            datetime: 1683043200, // Unix timestamp for example
            url: `https://example.com/${symbol}-increased-revenue`,
        },
        // Add more mock news items as needed
    ];

    useEffect(() => {
        fetchCompanyNews();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [symbol]);

    const fetchCompanyNews = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/stock/companyNews`, {
                params: {
                    symbol: symbol.trim().toUpperCase(),
                    from: formattedFromDate,
                    to: formattedToDate,
                },
            });
            setNews(response.data);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching company news:', err);
            setError('Failed to load company news. Displaying mock data.');
            // Use mock data as fallback
            setNews(mockNews);
            setLoading(false);
        }
    };

    return (
        <div className="company-news-container">
            <h2>Company News for {symbol.toUpperCase()}</h2>
            
            {/* Error Message */}
            {error && <p className="error-message">{error}</p>}

            {/* Loading Indicator */}
            {loading && (
                <div className="spinner-container">
                    <div className="spinner"></div>
                    <p>Loading company news...</p>
                </div>
            )}

            {/* News Articles */}
            {!loading && news.length > 0 && (
                <ul className="news-list">
                    {news.map((article, index) => (
                        <li key={index} className="news-item">
                            <h3 className="news-title">{article.headline}</h3>
                            <p className="news-summary">{article.summary}</p>
                            <div className="news-meta">
                                <span className="news-date">{new Date(article.datetime * 1000).toLocaleDateString()}</span>
                                <a href={article.url} target="_blank" rel="noopener noreferrer" className="read-more">Read More</a>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {/* No News Found */}
            {!loading && news.length === 0 && !error && (
                <p>No news articles found for {symbol.toUpperCase()} in the specified date range.</p>
            )}
        </div>
    );
};

export default CompanyNews;

