import React from 'react';
import {NavLink} from 'react-router-dom';
import './Sidebar.css';

const Sidebar = () => {
    const getActiveClass = ({isActive}) => (isActive ? 'active' : '');
    return (
        <nav className="sidebar">
            <ul>
                <li><NavLink to="/" className={getActiveClass}>
                    Home
                </NavLink></li>
                <li>
                    <NavLink to="/favourites" className={getActiveClass}>
                        Favourites
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/account" className={getActiveClass}>
                        Account
                    </NavLink>
                </li>
            </ul>
        </nav>
    );
};

export default Sidebar;