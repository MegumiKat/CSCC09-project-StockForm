import React, { useEffect, useState } from "react";
import axios from "axios";
import "./CompanyProfile.css";

const CompanyProfile = ({ symbol }) => {
  const [company, setCompany] = useState(null);
  const [earnings, setEarnings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const companyResponse = await axios.get(
          `${API_BASE_URL}/stock/companyProfile2?symbol=${symbol}`, {withCredentials: true}
        );
        setCompany(companyResponse.data);

        const earningsResponse = await axios.get(
          `${API_BASE_URL}/stock/earnings?symbol=${symbol}`, {withCredentials: true}
        );
        setEarnings(earningsResponse.data);

        setLoading(false);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to fetch data. Please try again later.");
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (!company) {
    return <div>Company data not found!</div>;
  }

  return (
    <div className="company-profile-container">
      <h1>{company.name}</h1>
      <img
        src={company.logo}
        alt={`${company.name} Logo`}
        width={150}
        className="company-logo"
      />
      <div className="company-info">
        <p><strong>Ticker:</strong> {company.ticker}</p>
        <p><strong>Industry:</strong> {company.finnhubIndustry}</p>
        <p><strong>IPO Date:</strong> {new Date(company.ipo).toLocaleDateString()}</p>
        <p><strong>Market Cap:</strong> ${company.marketCapitalization.toFixed(2)}M</p>
        <p><strong>Shares Outstanding:</strong> {company.shareOutstanding}</p>
        <p><strong>Phone:</strong> {company.phone}</p>
        <p>
          <strong>Website:</strong>{" "}
          <a href={company.weburl} target="_blank" rel="noopener noreferrer">
            {company.weburl}
          </a>
        </p>
      </div>

      <h2>Earnings</h2>
      <table className="earnings-table">
        <thead>
          <tr>
            <th>Quarter</th>
            <th>Year</th>
            <th>Actual</th>
            <th>Estimate</th>
            <th>Surprise</th>
            <th>Surprise (%)</th>
          </tr>
        </thead>
        <tbody>
          {earnings.map((earning, index) => (
            <tr key={index}>
              <td>{`Q${earning.quarter}`}</td>
              <td>{earning.year}</td>
              <td>{earning.actual}</td>
              <td>{earning.estimate}</td>
              <td>{earning.surprise}</td>
              <td>{earning.surprisePercent.toFixed(2)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CompanyProfile;
