// App.mjs
import React from 'react';
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';
import Login from './component/Auth/Login.js';
import Signup from './component/Auth/Signup.js';
import ResetPassword from "./component/Auth/ResetPassword";

function App() {
    return (
        <Router>
            <Routes>

                <Route path="/" element={<Login/>}/>
                <Route path="/signup" element={<Signup/>}/>
                <Route path="/ResetPassword" element={<ResetPassword/>}/>


            </Routes>
        </Router>
    );
}

export default App;