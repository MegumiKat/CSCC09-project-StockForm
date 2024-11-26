import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './UserProfile.css';

const UserProfile = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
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
            setAvatarUrl(userData.avatar || ''); // 初始化头像URL
            setLoading(false);
        } catch (err) {
            console.error('Error fetching user profile:', err);
            setError('Failed to load user profile.');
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
            img.onload = () => resolve(true); // 图片加载成功
            img.onerror = () => reject(false); // 图片加载失败
            img.src = url;
        });
    };

    const handleAvatarUrlSave = async () => {
        if (!avatarUrl.trim()) {
            setError('Please provide a valid URL for the avatar.');
            return;
        }

        try {
            // 验证URL是否是图片
            await validateImageUrl(avatarUrl);
            const response = await axios.post(
                `${API_BASE_URL}/UserInfo/avatar`,
                { avatarUrl },
                { withCredentials: true }
            );
            setUser(response.data.data); // 更新用户数据，包括头像
            setSuccessMessage('Avatar updated successfully.');
            setError('');
        } catch (err) {
            if (!err) {
                setError('The provided URL is not a valid image.');
            } else {
                console.error('Error updating avatar URL:', err);
                setError('Failed to update avatar URL.');
            }
            setSuccessMessage('');
        }
    };

    const handleSave = async () => {
        if (!formData.userName.trim()) {
            setError('Name cannot be empty.');
            setSuccessMessage('');
            return;
        }

        try {
            const response = await axios.post(`${API_BASE_URL}/UserInfo/update`, { userName: formData.userName }, { withCredentials: true });
            setUser(response.data.data);
            setEditing(false);
            setError('');
            setSuccessMessage('Profile updated successfully.');
        } catch (err) {
            console.error('Error updating profile:', err);
            setError('Failed to update profile.');
            setSuccessMessage('');
        }
    };

    if (loading) {
        return (
            <div className="user-profile">
                <p>Loading...</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="user-profile">
                <div className="error-message">{error || 'No user data available.'}</div>
            </div>
        );
    }

    return (
        <div className="user-profile">
            {error && <div className="error-message">{error}</div>}
            {successMessage && <div className="success-message">{successMessage}</div>}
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
                        <button className="profile-button" onClick={handleAvatarUrlSave}>
                            Save Avatar URL
                        </button>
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
        </div>
    );
};

export default UserProfile;