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
    const [avatarPreview, setAvatarPreview] = useState('');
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
            setAvatarPreview(userData.avatar || '');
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
        const url = e.target.value;
        setAvatarUrl(url);
        setAvatarPreview(url);
    };

    const validateImageUrl = async (url) => {
        try {
            const img = new Image();
            img.src = url;
            await img.decode();
            return true;
        } catch {
            return false;
        }
    };

    const handleSave = async () => {
        if (!formData.userName.trim()) {
            notifyError('Name cannot be empty.');
            return;
        }

        if (avatarUrl.trim()) {
            const isValidImage = await validateImageUrl(avatarUrl);
            if (!isValidImage) {
                notifyError('The provided URL is not a valid image.');
                return;
            }
        }

        try {
            const response = await axios.patch(
                `${API_BASE_URL}/UserInfo`,
                { userName: formData.userName, avatarUrl },
                { withCredentials: true }
            );
            // console.log("1");

            setUser(response.data.data);
            setEditing(false);
            notifySuccess('Profile updated successfully.');
        } catch (err) {
            console.log("error goes here");
            console.error('Error updating profile:', err);
            notifyError('Failed to update profile.');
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
            {avatarPreview && (
                <div className="avatar-container">
                    <img
                        src={avatarPreview}
                        alt="User Avatar Preview"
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
                            placeholder="https://....."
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