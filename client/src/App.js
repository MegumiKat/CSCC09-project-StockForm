// App.mjs
import React from 'react';
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';
import Login from './component/Auth/Login.js';
import Signup from './component/Auth/Signup.js';
import ResetPassword from "./component/Auth/ResetPassword";
import StockAreaChart from "./component/StockAreaChart/StockAreaChart.mjs";

function App() {
    return (
        <div className="App">
            <StockAreaChart symbol="PTON"/> {/* Pass the stock symbol as a prop */}
        </div>
    );
}

export default App;