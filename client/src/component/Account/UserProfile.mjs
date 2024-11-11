// UserProfile.mjs

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './UserProfile.css';

const UserProfile = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [editing, setEditing] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '' });

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    const mockUser = {
        name: 'Ryan Zhang',
        email: 'ryan@gmail.com',
        joined: 'March 2020',
    };

    useEffect(() => {
        fetchUserProfile();
    }, []);

    const fetchUserProfile = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/account/profile`);
            setUser(response.data);
            setFormData({ name: response.data.name, email: response.data.email });
            setLoading(false);
        } catch (err) {
            console.error('Error fetching user profile:', err);
            setError('Failed to load user profile. Displaying mock data.');
            setUser(mockUser);
            setFormData({ name: mockUser.name, email: mockUser.email });
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        if (!formData.name.trim() || !formData.email.trim()) {
            setError('Name and Email cannot be empty.');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError('Please enter a valid email address.');
            return;
        }

        try {
            const response = await axios.post(`${API_BASE_URL}/account/profile`, formData);
            setUser(response.data);
            setEditing(false);
            setError('');
            setSuccess('Profile updated successfully.');
        } catch (err) {
            console.error('Error updating profile:', err);
            setError('Failed to update profile.');
            setSuccess('');
        }
    };

    if (loading) {
        return (
            <div className="user-profile-container">
                <p>Loading user profile...</p>
                <div className="spinner"></div> 
            </div>
        );
    }

    if (!user) {
        return (
            <div className="user-profile-container">
                <h2>User Profile</h2>
                {error ? <p className="error-message">{error}</p> : <p>No user data available.</p>}
            </div>
        );
    }

    return (
        <div className="user-profile-container">
            <h2>User Profile</h2>
            {error && <p className="error-message">{error}</p>}
            {success && <p className="success-message">{success}</p>}
            {editing ? (
                <div className="profile-edit-form">
                    <div className="profile-item">
                        <label htmlFor="name">Name:</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="profile-item">
                        <label htmlFor="email">Email:</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="button-group">
                        <button onClick={handleSave} className="save-button">Save</button>
                        <button onClick={() => { setEditing(false); setError(''); setSuccess(''); }} className="cancel-button">Cancel</button>
                    </div>
                </div>
            ) : (
                <div className="profile-display">
                    <div className="profile-item">
                        <span className="profile-label">Name:</span>
                        <span className="profile-value">{user.name}</span>
                    </div>
                    <div className="profile-item">
                        <span className="profile-label">Email:</span>
                        <span className="profile-value">{user.email}</span>
                    </div>
                    <div className="profile-item">
                        <span className="profile-label">Joined:</span>
                        <span className="profile-value">{user.joined}</span>
                    </div>
                    <button onClick={() => setEditing(true)} className="edit-button">Edit Profile</button>
                </div>
            )}
        </div>
    );

};

export default UserProfile;

