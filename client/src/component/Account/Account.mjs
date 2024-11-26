import React from 'react';
import {NavLink, Routes, Route} from 'react-router-dom';
import UserProfile from './UserProfile.mjs';
import FriendList from './FriendList.mjs';
import CurrentAssets from './CurrentAsset.mjs';
import './Account.css';

const Account = () => {
    const getActiveClass = ({isActive}) => (isActive ? 'active-sub' : '');
    // api/account/assets; response.data.bankbalance; data.investments
    // api/account/profile; data.name; data.email 
    // api/account/purchases; purchase.item; purchase.date; purchase.amount
    return (
        <div className="account-container">
            <h1>Account</h1>
            <div className="account-subnav">
                <NavLink to="profile" className={getActiveClass}>
                    User Profile
                </NavLink>
                <NavLink to="friendsList" className={getActiveClass}>
                    Friends List
                </NavLink>
                <NavLink to="assets" className={getActiveClass}>
                    Current Assets
                </NavLink>
            </div>
            <div className="account-content">
                <Routes>
                    <Route path="profile" element={<UserProfile/>}/>
                    <Route path="friendsList" element={<FriendList/>}/>
                    <Route path="assets" element={<CurrentAssets/>}/>
                    <Route path="*" element={<UserProfile/>}/>
                </Routes>
            </div>
        </div>
    );
};

export default Account;