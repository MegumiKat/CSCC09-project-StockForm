import React from 'react';
import './Card.css';
import StockAreaChart from "../StockAreaChart/StockAreaChart.mjs";

function Card({stock}) {
    const {stockCode, stockCompanyName, chartData} = stock;
    // const { stockCode, companyName, price, priceChange, chartData, pricePaid, qty, returnPercentage } = stock;

    return (
        <div className="card-container">
            <div className="card-header">
                <h2>{stockCode}</h2>
                <p>{stockCompanyName}</p>
            </div>

            <div className="card-chart">
                {/*<img src={chartData} alt={`${1} chart`}/>*/}
                < StockAreaChart symbol={stockCode} />
            </div>

        </div>
    );
}

export default Card;