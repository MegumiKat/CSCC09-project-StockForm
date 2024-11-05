import React, {useState, useCallback} from "react";
import "./Login.css";

import Box from '@mui/material/Box';
import Links from '@mui/material/Link';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import InputAdornment from '@mui/material/InputAdornment';
import { useRouter } from 'src/routes/hooks';
import { Iconify } from 'src/components/iconify';
import axios from 'axios';

import {Link, useNavigate} from 'react-router-dom';


export function Login() {

    const router = useRouter();

    const [showPassword, setShowPassword] = useState(false);
    const [password, setPassword] = useState('');

    const [username, setUsername] = useState('');

    const [loading, setLoading] = useState(false);

    const [message, setMessage] = useState('');
    const [inputError, setInputError] = useState('');

    const navigate = useNavigate();

    const handleSignIn = useCallback(async () => {
        setLoading(true);
        try {
            const response = await axios.post('/api/auth/signin', { email, password });
            if (response.status === 200) {
                router.push('/');
            }
        } catch (error) {
            console.error('Sign-in failed:', error);
        } finally {
            setLoading(false);
        }
    }, [router, email, password]);

    const renderForm = (
        <Box display="flex" flexDirection="column" alignItems="flex-end">
            <TextField
                fullWidth
                name="email"
                label="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                InputLabelProps={{ shrink: true }}
                className="login-title"
            />

            <Links variant="body2" color="inherit" className="login-forgot-password">
                Forgot password?
            </Links>

            <TextField
                fullWidth
                name="password"
                label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                InputLabelProps={{ shrink: true }}
                type={showPassword ? 'text' : 'password'}
                InputProps={{
                    endAdornment: (
                        <InputAdornment position="end">
                            <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                                <Iconify icon={showPassword ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                            </IconButton>
                        </InputAdornment>
                    ),
                }}
                className="login-button"
            />

            <LoadingButton
                fullWidth
                size="large"
                type="submit"
                color="inherit"
                variant="contained"
                onClick={handleSignIn}
                loading={loading}
            >
                Sign in
            </LoadingButton>
        </Box>
    );


    return (
        <div className="relative-container">
            <div className="login-container">
                <h1 id="title">Title</h1>
                <p id="error-box"></p>
                <form className="complex_form">
                    <input
                        type="text"
                        name="username"
                        className="form_element"
                        placeholder="Enter a username"
                        required
                    />
                    <input
                        type="password"
                        name="password"
                        className="form_element"
                        placeholder="Enter a password"
                        required
                    />
                    <div>
                        <button id="signin" name="action" className="btn">Sign in</button>
                        or <button id="signup" name="action" className="btn">Sign up</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Login;