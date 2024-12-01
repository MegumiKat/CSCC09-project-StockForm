import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import './Sidebar.css';
import { FaSignOutAlt } from 'react-icons/fa';
import axios from 'axios';
import { disconnectSocket } from '../socket.mjs';

const Sidebar = ({ setIsAuthenticated }) => {
    const navigate = useNavigate();
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleLogout = async () => {
        setIsLoggingOut(true);
        try {
            const response = await axios.post(`${API_BASE_URL}/logout`, {}, { withCredentials: true });
            if (response.status === 200) {
                setIsAuthenticated(false);
                sessionStorage.removeItem('isAuthenticated');
                disconnectSocket();
                navigate('/login');
            }
        } catch (error) {
            console.error('Logout failed:', error);
            alert('Failed to log out. Please try again.');
        } finally {
            setIsLoggingOut(false);
        }
    };

    const getActiveClass = ({ isActive }) => (isActive ? 'active' : '');

    return (
        <nav className="sidebar">
            <ul>
                <li>
                    <NavLink to="/" className={getActiveClass}>Home</NavLink>
                </li>
                <li>
                    <NavLink to="/favourites" className={getActiveClass}>Favourites</NavLink>
                </li>
                <li>
                    <NavLink to="/account" className={getActiveClass}>Account</NavLink>
                </li>
                <li>
                    <NavLink to="/pending" className={getActiveClass}>Friends</NavLink>
                </li>
                <li>
                    <NavLink to="/searching" className={getActiveClass}>Searching</NavLink>
                </li>
                <li>
                    <NavLink to="/ranking" className={getActiveClass}>Ranking</NavLink>
                </li>
            </ul>
            <div className="logout-section">
                <button
                    className="logout-button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                >
                    <FaSignOutAlt className="logout-icon" />
                    {isLoggingOut ? 'Logging Out...' : 'Logout'}
                </button>
            </div>
        </nav>
    );
};

export default Sidebar;