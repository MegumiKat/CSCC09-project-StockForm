import React, { useState } from 'react';
import axios from 'axios';
import './SearchUser.css';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
const SearchUser = () => {
    const [email, setEmail] = useState('');
    const [searchResult, setSearchResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [requestStatus, setRequestStatus] = useState(''); // For friend request status
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;
    const handleSearch = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSearchResult(null);
        setRequestStatus('');

        try {
            const response = await axios.get(`${API_BASE_URL}/users/search`, {
                params: { query: email },
                withCredentials: true      
            });            
            console.log(response.data.users[0]);
            setSearchResult(response.data.users[0]);
            window.alert('People found!');
        } catch (err) {
            console.log(err);
            window.alert('You cannnot add yourself or the user does not exist!');
            if (err.response) {
                if (err.response.status === 404) {
                    setError('User not found.');
                } else {
                    setError(err.response.data.error || 'An error occurred.');
                }
            } else {
                setError('Network error. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleAddFriend = async () => {
        setRequestStatus('');
        try {
            const response = await axios.post(`${API_BASE_URL}/friends/request`, 
                { toUserName: searchResult.email }, 
                { withCredentials: true }
            );        
            // console.log(response);
            window.alert('Request send!');
            setRequestStatus('Friend request sent successfully.');
            toast.success('Friend request sent successfully.');
        } catch (err) {
            console.log(err);
            if (err.response) {
                setRequestStatus(err.response.data.error || 'Failed to send friend request.');
            } else {
                setRequestStatus('Network error. Please try again.');
            }
        }
    };

    return (
        <div className="search-user-container">
            <h2>Search Users by Email</h2>
            <form onSubmit={handleSearch} className="search-form">
                <input
                    type="email"
                    placeholder="Enter user's email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <button type="submit" disabled={loading}>
                    {loading ? 'Searching...' : 'Search'}
                </button>
            </form>
            {searchResult && (
                <div className="search-result">
                    <p><strong>Email:</strong> {searchResult.email}</p>
                    <p><strong>Username:</strong> {searchResult.userName}</p>
                    <button onClick={handleAddFriend}>Add Friend</button>
                    {requestStatus && <p className="status-message">{requestStatus}</p>}
                </div>
            )}
            <ToastContainer 
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
            />
        </div>
    );
};

export default SearchUser;

