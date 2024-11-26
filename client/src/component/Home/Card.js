import React from 'react';
import './Card.css';
import StockAreaChart from "../StockAreaChart/StockAreaChart.mjs";
import {Link} from "react-router-dom";

function Card({stock, showCancelButton, onCancel}) {
    const {stockCode, stockCompanyName} = stock;
    // const { stockCode, companyName, price, priceChange, chartData, pricePaid, qty, returnPercentage } = stock;

    return (
        <Link to={`/singleStock/${stockCode}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="card-container">
                <div className="card-header">
                    <h2>{stockCode}
                    {showCancelButton && (
                            <button
                                className="cancel-icon"
                                onClick={(e) => {
                                    e.preventDefault(); // Prevent link navigation
                                    onCancel && onCancel(stockCode);
                                }}
                            >x</button>
                        )}
                    </h2>
                    <p>{stockCompanyName}</p>
                </div>
                <div className="card-chart">
                    <StockAreaChart symbol={stockCode} time="month" />
                </div>
            </div>
        </Link>
    );
}

export default Card;