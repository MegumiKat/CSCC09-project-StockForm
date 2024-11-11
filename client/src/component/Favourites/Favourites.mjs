
import React, { useState, useEffect } from 'react';
import axios from 'axios'; 
import './Favourites.css';

const Favourites = () => {
  const [favourites, setFavourites] = useState([]);
  const [selectedItemId, setSelectedItemId] = useState('');
  const [itemSize, setItemSize] = useState(16);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // CHANGE IT!!!!!
  const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

  const predefinedFavourites = [
    { id: '1', name: 'Apple', description: 'Apple stock' },
    { id: '2', name: 'IBM', description: 'IBM stock' },
  ];

  useEffect(() => {
    fetchFavourites();
    const savedSize = localStorage.getItem('itemSize');
    if (savedSize) {
      setItemSize(Number(savedSize));
    }
  }, []);

  const fetchFavourites = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/favourites`);
      setFavourites(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching favourites:', err);
      setError('Failed to load favourites.');
      setLoading(false);
    }
  };

  useEffect(() => {
    localStorage.setItem('itemSize', itemSize);
  }, [itemSize]);

  const handleSelectionChange = (e) => {
    setSelectedItemId(e.target.value);
    setError('');
  };

  const selectedItem = predefinedFavourites.find((item) => item.id === selectedItemId);

  const handleAdd = async () => {
    if (!selectedItemId) {
      setError('Please select an item to add.');
      return;
    }

    try {
      const newItem = {
        name: selectedItem.name,
        description: selectedItem.description,
      };
      const response = await axios.post(`${API_BASE_URL}/favourites`, newItem);
      setFavourites([...favourites, response.data]);
      setSelectedItemId('');
      setError('');
    } catch (err) {
      console.error('Error adding favourite:', err);
      setError('Failed to add favourite.');
    }
  };

  const handleRemove = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/favourites/${id}`);
      const updatedFavourites = favourites.filter((item) => item.id !== id);
      setFavourites(updatedFavourites);
    } catch (err) {
      console.error('Error removing favourite:', err);
      setError('Failed to remove favourite.');
    }
  };

  const handleSizeChange = (e) => {
    setItemSize(Number(e.target.value));
  };

  if (loading) {
    return (
      <div className="favourites-container">
        <p>Loading favourites...</p>
      </div>
    );
  }

  return (
    <div className="favourites-container">
      <h1>My Favourites</h1>

      <div className="controls">
        <div className="add-item">
          <label htmlFor="favouriteSelect">Select Favourite:</label>
          <select
            id="favouriteSelect"
            value={selectedItemId}
            onChange={handleSelectionChange}
          >
            <option value="">-- Choose an option --</option>
            {predefinedFavourites.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        {selectedItem && (
          <div className="selected-description">
            <p><strong>Description:</strong> {selectedItem.description}</p>
          </div>
        )}

        <div className="add-button-container">
          <button
            onClick={handleAdd}
            disabled={!selectedItemId}
            className="add-button"
          >
            Add Favourite
          </button>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {favourites.length === 0 ? (
        <p>No favourites added yet.</p>
      ) : (
        <ul className="favourites-list">
          {favourites.map((item) => (
            <li
              key={item.id}
              className="favourite-item"
              style={{ fontSize: `${itemSize}px`, padding: `${itemSize * 0.5}px` }}
            >
              <div className="favourite-details">
                <h2>{item.name}</h2>
                <p>{item.description}</p>
              </div>
              <button onClick={() => handleRemove(item.id)} className="remove-button">
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Favourites;





