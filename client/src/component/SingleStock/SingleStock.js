import React, {useState} from "react";
import {useParams} from "react-router-dom";
import "./SingleStock.css";
import StockAreaChart from "../StockAreaChart/StockAreaChart.mjs";
import StockTrade from "../StockTrade/StockTrade.mjs";
import CompanyProfile from "../CompanyProfile/CompanyProfile.mjs";
import Recommend from "../Recommends/Recommend.mjs";
import CompanyNews from "../Company/CompanyNews.mjs";
import CompanyPurchase  from "../Company/CompanyPurchase.mjs";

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
                       <CompanyPurchase symbol={stockCode}/>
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
                        <CompanyNews symbol={stockCode}/>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SingleStock;