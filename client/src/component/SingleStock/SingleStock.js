import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import "./SingleStock.css";
import StockAreaChart from "../StockAreaChart/StockAreaChart.mjs";
import StockTrade from "../StockTrade/StockTrade.mjs";
import CompanyProfile from "../CompanyProfile/CompanyProfile.mjs";
import Recommend from "../Recommends/Recommend.mjs";
import CompanyNews from "../Company/CompanyNews.mjs";
import CompanyPurchase from "../Company/CompanyPurchase.mjs";
import CompanySell from "../Company/CompanySell.mjs";
import axios from "axios";

const SingleStock = () => {
    const { stockCode } = useParams();
    const [view, setView] = useState("monthly");
    const [ownsStock, setOwnsStock] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    // Check if the user owns the stock
    useEffect(() => {
        const checkOwnership = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`${API_BASE_URL}/stock/ownership`, {
                    params: { stockCode },
                    withCredentials: true,
                });
                setOwnsStock(response.data.ownsStock);
                setError("");
            } catch (err) {
                console.error("Error checking stock ownership:", err);
                setError("Failed to determine stock ownership.");
            } finally {
                setLoading(false);
            }
        };

        checkOwnership();
    }, [stockCode]);

    const renderChart = () => {
        switch (view) {
            case "daily":
                return <StockAreaChart symbol={stockCode} time={"day"} />;
            case "monthly":
                return <StockAreaChart symbol={stockCode} time={"month"} />;
            case "weekly":
                return <StockAreaChart symbol={stockCode} time={"week"} />;
            default:
                return null;
        }
    };

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    return (
        <div className="whole">
            <div className="single-stock-container">
                <div className="chart-display">
                    <div className="chart-toggle-buttons">
                        <button
                            className={view === "daily" ? "active" : ""}
                            onClick={() => setView("daily")}
                        >
                            Daily
                        </button>
                        <button
                            className={view === "weekly" ? "active" : ""}
                            onClick={() => setView("weekly")}
                        >
                            Weekly
                        </button>
                        <button
                            className={view === "monthly" ? "active" : ""}
                            onClick={() => setView("monthly")}
                        >
                            Monthly
                        </button>
                    </div>
                    <div className="card-chart-Single">{renderChart()}</div>
                </div>

                <div className="stock-details">
                    <div className="real-price">
                        <StockTrade symbol={stockCode} />
                    </div>

                    <div className="stock-info">
                        <CompanyPurchase symbol={stockCode} />
                        {ownsStock && <CompanySell symbol={stockCode} />}
                    </div>
                </div>
            </div>

            <div className="recommend">
                <Recommend symbol={stockCode} />
            </div>

            <div className="company-info">
                <div className="company-details">
                    <div className="company-profile">
                        <CompanyProfile symbol={stockCode} />
                    </div>
                    <div className="company-news">
                        <CompanyNews symbol={stockCode} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SingleStock;