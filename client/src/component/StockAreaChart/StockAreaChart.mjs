import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import axios from 'axios';
import 'chart.js/auto';

const StockAreaChart = ({ symbol, time}) => {
    const [chartData, setChartData] = useState(null);
    const [error, setError] = useState(null);
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;
    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/stocks/history/${symbol}?time=month`, {withCredentials: true});
                const data = response.data;

                const dates = data.quotes.map(quote => {
                    const date = new Date(quote.date);
                    if (time === 'month') {
                        // Show only MM/DD for 'month'
                        return `${date.getMonth() + 1}/${date.getDate()}`;
                    } else if (time === 'week') {
                        // Show MM/DD HH:mm for 'week'
                        return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
                    } else if (time === 'day') {
                        // Show HH:mm for 'day'
                        return `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
                    }
                    return date.toLocaleString(); // Fallback to default format
                });
                const prices = data.quotes.map(quote => quote.close);

                // check the whole trend of the stock price
                const isDowntrend = prices[0] > prices[prices.length - 1];
                const borderColor = isDowntrend ? 'rgba(255, 99, 132, 1)' : 'rgba(75, 192, 192, 1)';
                const backgroundColor = isDowntrend ? 'rgba(255, 99, 132, 0.5)' : 'rgba(75, 192, 192, 0.5)';
                setChartData({
                    labels: dates,
                    datasets: [
                        {
                            label: `Closing Price (${symbol})`,
                            data: prices,
                            borderColor: borderColor,
                            backgroundColor: backgroundColor,
                            fill: true,
                            borderWidth: 2,
                            tension: 0.3,
                        },
                    ],
                });
            } catch (error) {
                console.error('Error fetching data:', error);
                setError(error.message);
            }
        };

        fetchData();
    }, [symbol,time]);

    if (error) return <div>Error: {error}</div>;
    if (!chartData) return <div>Loading...</div>;

    return (
        <div className="chart-container">
            <Line
                data={chartData}
                options={{
                    responsive: true,
                    scales: {
                        x: {
                            title: {display: true, 
                                text: time === 'day' ? `Date: ${new Date().getMonth() + 1}/${new Date().getDate()}` : 'Date',},
                        },
                        y: {
                            title: {display: true, text: 'Price (USD)'},
                        },
                    },
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top',
                        },
                    },
                }}
            />
        </div>
    );
};

export default StockAreaChart;
