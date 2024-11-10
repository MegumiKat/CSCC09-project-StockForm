import { useState } from 'react';
import './App.css';
import Sidebar from './component/Sidebar/Sidebar.mjs';
import Favourites from './component/Favourites/Favourites.mjs';
import Account from './component/Account/Account.mjs';
import Login from './component/Auth/Login.js';
import Signup from './component/Auth/Signup.js';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    return (
        <Router>
            <div className="App">
                {isAuthenticated ? (
                    <>
                        <Sidebar />
                        <Routes>
                            <Route path="/favourites" element={<Favourites />} />
                            <Route path="/account/*" element={<Account />} />
                        </Routes>
                    </>
                ) : (
                    <Routes>
                        <Route path="/signup" element={<Signup setIsAuthenticated={setIsAuthenticated} />} />
                        <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} />} />
                        <Route path="*" element={<Navigate to="/login" />} />
                    </Routes>
                )}
            </div>
        </Router>
    );
}

export default App;