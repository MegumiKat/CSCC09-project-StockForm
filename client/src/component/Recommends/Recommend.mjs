import React, { useEffect, useState } from "react";
import "./Recommend.css";
import axios from "axios";

const Recommend = ({ symbol }) => {
    const [recommendations, setRecommendations] = useState([]);
    const [error, setError] = useState(null);
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const response = await axios.get(
                    `${API_BASE_URL}/stock/recommendation?symbol=${symbol}`, {withCredentials: true}
                );
                setRecommendations(response.data);
            } catch (err) {
                setError("Failed to fetch recommendations");
                console.error(err);
            }
        };

        fetchRecommendations();
    }, [symbol]);

    if (error) return <div className="error">{error}</div>;
    if (recommendations.length === 0) return <div>Loading recommendations...</div>;

    return (
        <div className="recommend-container">
            <div className="recommend-grid">
                {recommendations.slice(0,1).map((recommendation, index) => (
                    <div className="recommend-card" key={index}>
                        <h2>Recommendations until {recommendation.period}</h2>
                        <p><strong>Number of recommendations that fall into the Strong Buy category :</strong> {recommendation.strongBuy}</p>
                        <p><strong>Number of recommendations that fall into the Buy category : </strong> {recommendation.buy}</p>
                        <p><strong>Number of recommendations that fall into the Hold category :</strong> {recommendation.hold}</p>
                        <p><strong>Number of recommendations that fall into the Sell category :</strong> {recommendation.sell}</p>
                        <p><strong>Number of recommendations that fall into the Strong Sell category :</strong> {recommendation.strongSell}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Recommend;