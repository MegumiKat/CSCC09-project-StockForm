import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './UserProfile.css';
import ToastNotification, { notifySuccess, notifyError } from '../ToastNotification/ToastNotification.js';

const UserProfile = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [formData, setFormData] = useState({ userName: '', email: '' });
    const [avatarUrl, setAvatarUrl] = useState('');

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    useEffect(() => {
        fetchUserProfile();
    }, []);

    const fetchUserProfile = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/UserInfo`, { withCredentials: true });
            const userData = response.data.data;
            setUser(userData);
            setFormData({ userName: userData.userName, email: userData.email });
            setAvatarUrl(userData.avatar || '');
            setLoading(false);
        } catch (err) {
            console.error('Error fetching user profile:', err);
            notifyError('Failed to load user profile.');
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleAvatarUrlChange = (e) => {
        setAvatarUrl(e.target.value);
    };

    const validateImageUrl = (url) => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(true);
            img.onerror = () => reject(false);
            img.src = url;
        });
    };

    const handleSave = async () => {
        if (!formData.userName.trim()) {
            notifyError('Name cannot be empty.');
            return;
        }

        try {
            if (avatarUrl.trim()) {
                // Validate avatar URL before saving
                await validateImageUrl(avatarUrl);
            }

            // Send the update request to the server
            const response = await axios.post(
                `${API_BASE_URL}/UserInfo/update`,
                { userName: formData.userName, avatarUrl },
                { withCredentials: true }
            );

            setUser(response.data.data); // Update user data
            setEditing(false);
            notifySuccess('Profile updated successfully.');
        } catch (err) {
            if (err.response?.status === 400 && err.response?.data?.error === 'URL is not pointing to a valid image.') {
                notifyError('The provided URL is not a valid image.');
            } else {
                console.error('Error updating profile:', err);
                notifyError('Failed to update profile.');
            }
        }
    };

    if (loading) {
        return (
            <div className="user-profile">
                <p>Loading...</p>
                <ToastNotification />
            </div>
        );
    }

    if (!user) {
        return (
            <div className="user-profile">
                <div className="error-message">No user data available.</div>
                <ToastNotification />
            </div>
        );
    }

    return (
        <div className="user-profile">
            {user.avatar && (
                <div className="avatar-container">
                    <img
                        src={user.avatar}
                        alt="User Avatar"
                        className="avatar"
                    />
                </div>
            )}
            {editing ? (
                <div className="profile-form">
                    <label>
                        Name:
                        <input
                            type="text"
                            name="userName"
                            value={formData.userName}
                            onChange={handleChange}
                        />
                    </label>
                    <label>
                        Email:
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            disabled
                        />
                    </label>
                    <div className="avatar-url">
                        <label>Avatar URL:</label>
                        <input
                            type="url"
                            value={avatarUrl}
                            onChange={handleAvatarUrlChange}
                            placeholder="Enter a URL for your avatar"
                        />
                    </div>
                    <button className="profile-button" onClick={handleSave}>Save</button>
                    <button className="profile-button" onClick={() => setEditing(false)}>Cancel</button>
                </div>
            ) : (
                <div className="profile-info">
                    <p><strong>Name:</strong> {user.userName}</p>
                    <p><strong>Email:</strong> {user.email}</p>
                    <p><strong>Account Balance:</strong> ${user.account.toFixed(2)}</p>
                    <button className="profile-button" onClick={() => setEditing(true)}>Edit</button>
                </div>
            )}
            <ToastNotification />
        </div>
    );
};

export default UserProfile;