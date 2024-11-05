import React, {useRef, useState} from "react";
import "./Login.css";
import axios from 'axios';
import {Link, useNavigate} from 'react-router-dom';
import useCanvasBackground from '../Canvas/Canvas';

// import '../PublicNoteDisplay/PublicNoteDisplay.css'


function Login(props) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const [message, setMessage] = useState('');
    const [inputError, setInputError] = useState('');

    const navigate = useNavigate();

    // const canvasRef = useRef(null);
    // useCanvasBackground(canvasRef);

    async function handleSubmit(event) {
        event.preventDefault();
        setInputError('');
        setMessage('');

        if (!username) {
            setMessage('User name cannot be empty');
            setInputError('username');
            return;
        }

        try {
            const response = await axios.post("http://localhost:5000/", {username, password}, {withCredentials: true});
            setMessage(response.data.message);

            if (response.data.message.includes('successfully')) {
                navigate('/home');
            } else if (response.data.message.includes('Wrong')) {
                setInputError('password');
            } else if (response.data.message.includes("Username doesn't exist")) {
                setInputError('username');
            }
        } catch (err) {
            setMessage(err.response ? err.response.data.message : 'An error occurred');
        }
    }


    return (
        <div className="relative-container">
            <canvas
                ref={canvasRef}
                className="canvas-background"
            ></canvas>

            <div className="login-container">
                <h1 id="title">Title</h1>
                <form onSubmit={handleSubmit} className="complex-input">
                    <input
                        className="input-group"
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        style={{borderColor: inputError === 'username' ? 'red' : '#ccc'}}
                    />
                    <input
                        className="input-group"
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        style={{borderColor: inputError === 'password' ? 'red' : '#ccc'}}
                    />

                    <button className="log-in" type="submit">Log in</button>
                    <p><Link to="/signup" className="signup-link">Don't have account? Create!</Link></p>
                    <div style={{color: message.startsWith('User created') ? 'green' : 'red'}}>
                        {message}
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Login;