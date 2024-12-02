import React, {useState, useCallback, useEffect} from "react";
import "./Login.css";

import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import TextField from "@mui/material/TextField";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import LoadingButton from "@mui/lab/LoadingButton";
import InputAdornment from "@mui/material/InputAdornment";
import {useRouter} from "../routes/user-router";
import {Iconify} from "../iconify/iconify.js";
import axios from "axios";
// import {connectSocket} from "../socket.mjs";

import {Link} from "react-router-dom";

export function Login({setIsAuthenticated}) {
    const router = useRouter();

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;
    // const socketURL = process.env.REACT_APP_SOCKET_URL;

    const [showPassword, setShowPassword] = useState(false);
    const [password, setPassword] = useState("");

    const [email, setEmail] = useState("");

    const [loading, setLoading] = useState(false);

    const [errorMessage, setErrorMessage] = useState("");
    // const git_url = process.env.GIT_URL;

    // const handleLogin = () => {
    //     window.location.href = `https://stockformbackend.ryangptweb.com/oauth/github/callback`;
    // };

    const handleLogin = async () => {
        try {
            window.location.href = `https://stockformbackend.ryangptweb.com/oauth/github`;
        } catch (error) {
            console.error('Error during GitHub login:', error);
        }
    };

    const handleSignIn = useCallback(async () => {
        setLoading(true);
        setErrorMessage(""); // Clear previous errors

        if (!email) {
            setErrorMessage("Email is required");
            setLoading(false);
            return;
        }
        if (!password) {
            setErrorMessage("Password is required");
            setLoading(false);
            return;
        }

        try {
            const response = await axios.post(`${API_BASE_URL}/auth/signin`, {
                email,
                password
            }, {withCredentials: true});
            if (response.status === 200) {
                // connectSocket(socketURL); // socket connection
                // socket connection
                // connectSocket(socketURL);

                router.push("/");
                setIsAuthenticated(true);
            }
        } catch (error) {
            const message = error.response?.data || "username or password uncorrected";
            setErrorMessage(message);
            console.error("Sign-in failed:", error);
        } finally {
            setLoading(false);
        }
    }, [API_BASE_URL, setIsAuthenticated, router, email, password]);

    useEffect(() => {
        const checkAuthentication = async () => {
            try {
                const response = await fetch(`${process.env.REACT_APP_SOCKET_URL}/oauth/auth/status`, {
                    credentials: 'include',
                });

                if (response.ok) {
                    const data = await response.json();
                    setIsAuthenticated(data.isAuthenticated);
                    
                    if (data.isAuthenticated) {
                        router.push('/');
                    }
                } else {
                    console.error('Not authenticated');
                }
            } catch (error) {
                console.error('Error checking authentication status:', error);
            }
        };

        checkAuthentication();
    }, []); // Run once after component mounts

    const renderForm = (
        <Box className="login-form">
            <TextField
                fullWidth
                name="email"
                label="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={!!errorMessage}
                helperText={errorMessage} // Display error message for email field
                className="login-textfield"
            />

            {/*<Link to={"/ResetPassword"} variant="body2" color="inherit" className="login-forgot-password">*/}
            {/*    Forgot password?*/}
            {/*</Link>*/}

            <TextField
                fullWidth
                name="password"
                label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type={showPassword ? "text" : "password"}
                error={!!errorMessage}
                helperText={errorMessage} // Display error message for password field
                InputProps={{
                    endAdornment: (
                        <InputAdornment position="end">
                            <IconButton
                                onClick={() => setShowPassword(!showPassword)}
                                edge="end"
                                className="login-icon-button"
                            >
                                <Iconify icon={showPassword ? "solar:eye-bold" : "solar:eye-closed-bold"}/>
                            </IconButton>
                        </InputAdornment>
                    ),
                }}
            />

            <LoadingButton
                fullWidth
                size="large"
                type="submit"
                color="inherit"
                variant="contained"
                onClick={handleSignIn}
                loading={loading}
                className="login-button"
            >
                Sign in
            </LoadingButton>
        </Box>
    );

    return (
        <div className="relative-container">
            <Box className="login-header">
                <Typography variant="h5">Sign in</Typography>
                <Typography variant="body2" color="text.secondary">
                    Don’t have an account?
                    <Link to={"/signup"} variant="subtitle2" sx={{ml: 0.5}}>
                        Get started
                    </Link>
                </Typography>
            </Box>

            {renderForm}

            <Divider sx={{my: 3, '&::before, &::after': {borderTopStyle: 'dashed'}}}>
                <Typography
                    variant="overline"
                    sx={{color: 'text.secondary', fontWeight: 'fontWeightMedium'}}
                >
                    OR
                </Typography>
            </Divider>

            <Box className="login-social-icons">
                <IconButton color="inherit" onClick={handleLogin}>
                    <Iconify icon="eva:github-fill"/>
                </IconButton>
            </Box>


        </div>
    );
}

export default Login;