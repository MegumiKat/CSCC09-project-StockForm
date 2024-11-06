// App.mjs
import React from 'react';
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';
import Login from './component/Auth/Login.js';
import Signup from './component/Auth/Signup.js';

function App() {
    return (
        <Router>
            <Routes>

                <Route path="/login" element={<Login/>}/>
                <Route path="/signup" element={<Signup/>}/>


            </Routes>
        </Router>
    );
}

export default App;