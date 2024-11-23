import { useState, useEffect } from 'react';
import './App.css';
import Sidebar from './component/Sidebar/Sidebar.mjs';
import Favourites from './component/Favourites/Favourites.mjs';
import Account from './component/Account/Account.mjs';
import Login from './component/Auth/Login.js';
import Signup from './component/Auth/Signup.js';
import Home from './component/Home/Home.js';
import SingleStock from './component/SingleStock/SingleStock.js';
import CompanyNews from './component/Company/CompanyNews.mjs';
import CompanyPurchase from './component/Company/CompanyPurchase.mjs';
import StockTrade from './component/StockTrade/StockTrade.mjs';
import {BrowserRouter as Router, Routes, Route, Navigate} from 'react-router-dom';

function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(
        () => JSON.parse(sessionStorage.getItem('isAuthenticated')) || false
    );

    useEffect(() => {
        sessionStorage.setItem('isAuthenticated', JSON.stringify(isAuthenticated));
    }, [isAuthenticated]);

    return (
        <Router>
            <div className="App">
                {isAuthenticated ? (
                    <>
                        <Sidebar/>
                        <div className="content">
                            <Routes>
                                <Route path="/favourites" element={<Favourites/>}/>
                                <Route path="/account/*" element={<Account/>}/>
                                <Route path="/singleStock/:stockCode" element={<SingleStock />} />
                                <Route path="/" element={<Home/>}/>
                                <Route path="*" element={<Navigate to="/" />} />
                            </Routes>
                        </div>
                    </>
                ) : (
                    <Routes>
                        <Route path="/signup" element={<Signup setIsAuthenticated={setIsAuthenticated}/>}/>
                        <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated}/>}/>
                        <Route path="/news/:symbol" element={<CompanyNews />} /> {/* Route with URL parameter */}
                        <Route path="/purchase/:symbol" element={<CompanyPurchase />} />
                        <Route path="*" element={<Navigate to="/login"/>}/>
                    </Routes>
                )}
            </div>
        </Router>
    );
}

export default App;