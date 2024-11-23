import React, {useState} from "react";
import {useParams} from "react-router-dom";
import "./SingleStock.css";
import StockAreaChart from "../StockAreaChart/StockAreaChart.mjs";
import StockTrade from "../StockTrade/StockTrade.mjs";
import CompanyProfile from "../CompanyProfile/CompanyProfile.mjs";
import Recommend from "../Recommends/Recommend.mjs";
import CompanyNews from "../Company/CompanyNews.mjs";

const SingleStock = () => {
    const {stockCode} = useParams();
    const [view, setView] = useState("monthly");

    const renderChart = () => {
        switch (view) {
            case "daily":
                return <StockAreaChart symbol={stockCode} time={"day"}/>;
            case "monthly":
                return <StockAreaChart symbol={stockCode} time={"month"}/>;
            case "weekly":
                return <StockAreaChart symbol={stockCode} time={"week"}/>;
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
                    <div className="card-chart-Single">
                        {renderChart()}
                    </div>
                </div>


                <div className="stock-details">
                    <div className="real-price">
                        <StockTrade symbol={stockCode}/>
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

            <div className="recommend">
                <Recommend symbol={stockCode}/>
            </div>

            <div className="company-info">

                <div className="company-details">
                    <div className="company-profile">
                        <CompanyProfile symbol={stockCode}/>
                    </div>
                    <div className="company-news">
                        1
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SingleStock;