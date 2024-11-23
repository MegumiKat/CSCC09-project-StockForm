import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import axios from 'axios';
import 'chart.js/auto';

const StockDailyChart = ({ symbol, selectedDate }) => {
    const [chartData, setChartData] = useState(null);
    const [error, setError] = useState(null);
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await axios.get(
                    `${API_BASE_URL}/api/stocks/${symbol}/daily`,
                    { params: { date: selectedDate } }
                );
                const data = response.data;

                const date = new Date(data.date).toLocaleDateString();
                const prices = [data.open, data.high, data.low, data.close];

                setChartData({
                    labels: ['Open', 'High', 'Low', 'Close'],
                    datasets: [
                        {
                            label: `Stock Data (${symbol}) on ${date}`,
                            data: prices,
                            backgroundColor: [
                                'rgba(75, 192, 192, 0.6)',
                                'rgba(54, 162, 235, 0.6)',
                                'rgba(255, 206, 86, 0.6)',
                                'rgba(255, 99, 132, 0.6)',
                            ],
                            borderColor: 'rgba(75, 192, 192, 1)',
                            borderWidth: 1,
                        },
                    ],
                });
            } catch (error) {
                console.error('Error fetching daily stock data:', error);
                setError(error.message);
            }
        };

        fetchData();
    }, [symbol, selectedDate]);

    if (error) return <div>Error: {error}</div>;
    if (!chartData) return <div>Loading...</div>;

    return (
        <div className="chart-container">
            <Line
                data={chartData}
                options={{
                    responsive: true,
                    scales: {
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

export default StockDailyChart;