import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import axios from 'axios';
import 'chart.js/auto';

const YearlyStockAreaChart = ({ symbol }) => {
    const [chartData, setChartData] = useState(null);
    const [error, setError] = useState(null);
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/api/stocks/${symbol}/yearly`);
                const data = response.data;

                const dates = data.quotes.map(quote => {
                    const date = new Date(quote.date);
                    return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
                });
                const prices = data.quotes.map(quote => quote.close);

                const isDowntrend = prices[0] > prices[prices.length - 1];
                const borderColor = isDowntrend ? 'rgba(255, 99, 132, 0.2)' : 'rgba(75, 192, 192, 0.2)';
                const backgroundColor = isDowntrend ? 'rgba(255, 99, 132, 1)' : 'rgba(75, 192, 192, 1)';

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
                console.error('Error fetching yearly data:', error);
                setError(error.message);
            }
        };

        fetchData();
    }, [symbol]);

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
                            title: { display: true, text: 'Date' },
                            ticks: {
                                maxTicksLimit: 12, // Limit x-axis ticks to 12 (monthly view)
                            },
                        },
                        y: {
                            title: { display: true, text: 'Price (USD)' },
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

export default YearlyStockAreaChart;