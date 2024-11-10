//滚动型scroll
import React from 'react';
import Card from './Card';

function StockList({ filteredStocks }) {
    const stockCards = filteredStocks.map(stock => (
        <Card key={stock.stockCode} stock={stock} />
    ));

    return (
        <div className="stock-list">
            {stockCards}
        </div>
    );
}

export default StockList;