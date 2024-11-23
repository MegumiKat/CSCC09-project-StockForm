import React, {useState} from "react";
import {useParams} from "react-router-dom";
import "./SingleStock.css";
import StockAreaChart from "../StockAreaChart/StockAreaChart.mjs";
import YearlyStockAreaChart from "../StockAreaChart/YearlyStockAreaChart.mjs";
import StockDailyChart from "../StockAreaChart/StockDailyChart.mjs";

const SingleStock = () => {
    const {stockCode} = useParams();
    const [view, setView] = useState("monthly"); // Default view is monthly chart

    const renderChart = () => {
        switch (view) {
            case "daily":
                return <StockDailyChart symbol={stockCode} selectedDate={new Date().toISOString().split("T")[0]}/>;
            case "monthly":
                return <StockAreaChart symbol={stockCode}/>;
            case "yearly":
                return <YearlyStockAreaChart symbol={stockCode}/>;
            default:
                return null;
        }
    };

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
                            className={view === "monthly" ? "active" : ""}
                            onClick={() => setView("monthly")}
                        >
                            Monthly
                        </button>
                        <button
                            className={view === "yearly" ? "active" : ""}
                            onClick={() => setView("yearly")}
                        >
                            Yearly
                        </button>
                    </div>
                    <div className="card-chart-Single">
                        {renderChart()}
                    </div>
                </div>


                <div className="stock-details">
                    <div className="real-price">
                        <h1>1000</h1>
                    </div>

                    <div className="stock-info">
                        <h1>Stock Info</h1>
                        <p>Stock Code: {stockCode}</p>
                        <p>Stock Name: Apple Inc.</p>
                        <p>Stock Exchange: NASDAQ</p>
                        <p>Stock Sector: Technology</p>
                        <p>Stock Industry: Consumer Electronics</p>
                        <p>Stock Market Cap: 2.3T</p>
                        <p>Stock Dividend: 0.6%</p>
                        <p>Stock P/E Ratio: 28.6</p>
                        <p>Stock EPS: 3.68</p>
                        <p>Stock Volume: 100M</p>
                        <p>Stock Average Volume: 80M</p>
                    </div>
                </div>
            </div>

            <div className="recommand">
                <h1>Recommands</h1>
            </div>

            <div className="company-info">
                <div className="logo-name">
                    <img src="https://logo.clearbit.com/apple.com" alt="logo"/>
                    <h1>this is name!</h1>
                    <p>this is code</p>
                </div>

                <div className="company-details">
                    <div className="company-profile">1</div>
                    <div className="company-news">2</div>
                </div>
            </div>
        </div>
    );
};

export default SingleStock;