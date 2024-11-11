import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './CurrentAsset.css';

const CurrentAssets = () => {
    const [assets, setAssets] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editing, setEditing] = useState(false);
    const [formData, setFormData] = useState({ bankBalance: '', investments: '' });

    // CHANGE IT!!!
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    useEffect(() => {
        fetchAssets();
    }, []);

    const fetchAssets = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/account/assets`);
            setAssets(response.data);
            setFormData({ bankBalance: response.data.bankBalance, investments: response.data.investments });
            setLoading(false);
        } catch (err) {
            console.error('Error fetching current assets:', err);
            setError('Failed to load current assets.');
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        if (!formData.bankBalance || !formData.investments) {
            setError('Please fill in all fields.');
            return;
        }

        try {
            const response = await axios.post(`${API_BASE_URL}/account/assets`, formData);
            setAssets(response.data);
            setEditing(false);
            setError('');
        } catch (err) {
            console.error('Error updating assets:', err);
            setError('Failed to update assets.');
        }
    };

    if (loading) {
        return <div className="current-assets-container"><p>Loading current assets...</p></div>;
    }

    if (!assets) {
      return (
          <div className="asset-container">
              <h2>Asset</h2>
              {error ? <p className="error-message">{error}</p> : <p>No asset available.</p>}
          </div>
      );
    }
    return (
        <div className="current-assets-container">
            <h2>Current Assets</h2>
            {error && <p className="error-message">{error}</p>}
            {editing ? (
                <div className="assets-edit-form">
                    <div className="asset-item">
                        <label>Bank Balance:</label>
                        <input
                            type="text"
                            name="bankBalance"
                            value={formData.bankBalance}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="asset-item">
                        <label>Investments:</label>
                        <input
                            type="text"
                            name="investments"
                            value={formData.investments}
                            onChange={handleChange}
                        />
                    </div>
                    <button onClick={handleSave}>Save</button>
                    <button onClick={() => setEditing(false)}>Cancel</button>
                </div>
            ) : (
                <div className="assets-display">
                    <div className="asset-item">
                        <span className="asset-label">Bank Balance:</span>
                        <span className="asset-value">{assets.bankBalance}</span>
                    </div>
                    <div className="asset-item">
                        <span className="asset-label">Investments:</span>
                        <span className="asset-value">{assets.investments}</span>
                    </div>
                    <button onClick={() => setEditing(true)}>Edit Assets</button>
                </div>
            )}
        </div>
    );
};

export default CurrentAssets;
