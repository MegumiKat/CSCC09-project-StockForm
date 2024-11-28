import { useState, useEffect } from 'react';
import './App.css';
import Sidebar from './component/Sidebar/Sidebar.mjs';
import Account from './component/Account/Account.mjs';
import Login from './component/Auth/Login.js';
import Signup from './component/Auth/Signup.js';
import Home from './component/Home/Home.js';
import SingleStock from './component/SingleStock/SingleStock.js';
import CompanyNews from './component/Company/CompanyNews.mjs';
import CompanyPurchase from './component/Company/CompanyPurchase.mjs';
import FriendsPending from './component/Friends/FriendsPending.mjs';
import FavouriteHome from './component/Favourites/FavouritesHome.mjs';
import Ranking from './component/Ranking/Ranking.mjs';
import SearchUser from './component/Friends/SearchUser.mjs';
import { connectSocket } from './component/socket.mjs';
import { SocketProvider } from './component/SocketContext.mjs';
import {BrowserRouter as Router, Routes, Route, Navigate} from 'react-router-dom';

function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(
        () => JSON.parse(sessionStorage.getItem('isAuthenticated')) || false
    );

    const socketURL = process.env.REACT_APP_SOCKET_URL;

    useEffect(() => {
        sessionStorage.setItem('isAuthenticated', JSON.stringify(isAuthenticated));
        if(isAuthenticated){
            const sessionId = sessionStorage.getItem("socketSessionId");
            if (sessionId) {
                connectSocket(socketURL);
            }
        }
    }, [isAuthenticated]);

    return (
        <Router>
            <div className="App">
                {isAuthenticated ? (
                    <>
                        <Sidebar setIsAuthenticated={setIsAuthenticated} />
                        <SocketProvider>
                        <div className="content">
                            <Routes>
                                <Route path="/favourites" element={<FavouriteHome />} />
                                <Route path="/account/*" element={<Account />} />
                                <Route path="/pending" element={<FriendsPending />} />
                                <Route path="/searching" element={<SearchUser />} />
                                <Route path="/ranking" element={<Ranking />} />
                                <Route path="/singleStock/:stockCode" element={<SingleStock />} />
                                <Route path="/news/:symbol" element={<CompanyNews />} />
                                <Route path="/purchase/:symbol" element={<CompanyPurchase />} />
                                <Route path="/" element={<Home />} />
                                <Route path="*" element={<Navigate to="/" />} />
                            </Routes>
                        </div>
                        </SocketProvider>
                    </>
                ) : (
                    <Routes>
                        <Route path="/signup" element={<Signup setIsAuthenticated={setIsAuthenticated} />} />
                        <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} />} />
                        <Route path="*" element={<Navigate to="/login" replace />} />
                    </Routes>
                )}
            </div>
        </Router>
    );
}

export default App;