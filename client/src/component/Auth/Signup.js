import React, { useState, useCallback } from "react";
import "./Signup.css";

import Box from "@mui/material/Box";
import Links from "@mui/material/Link";
import Divider from "@mui/material/Divider";
import TextField from "@mui/material/TextField";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import LoadingButton from "@mui/lab/LoadingButton";
import InputAdornment from "@mui/material/InputAdornment";
import { useRouter } from "../routes/user-router";
import { Iconify } from "../iconify/iconify.js";
import axios from "axios";
import {Link} from "react-router-dom";

export function Signup({ setIsAuthenticated }) {
    const router = useRouter();
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [email, setEmail] = useState("");
    const [verificationCode, setVerificationCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [codeLoading, setCodeLoading] = useState(false);

    const [errorMessage, setErrorMessage] = useState("");

    const handleRegister = useCallback(async () => {
        setLoading(true);
        setErrorMessage("");

        if (!email) {
            setErrorMessage("Email is required.");
            setLoading(false);
            return;
        }
        if (!password) {
            setErrorMessage("Password is required.");
            setLoading(false);
            return;
        }
        // if (password.trim() !== confirmPassword.trim()) {
        //     setErrorMessage("Password and confirm password do not match.");
        //     setLoading(false);
        //     return;
        // }
        if (!verificationCode) {
            setErrorMessage("Verification code is required.");
            setLoading(false);
            return;
        }

        try {
            const response = await axios.post(`${API_BASE_URL}/auth/register`, { email, password, verificationCode }, { withCredentials: true });
            if (response.status === 200) {
                router.push("/");
                setIsAuthenticated(true);
            }
        } catch (error) {
            setErrorMessage(error.response?.data?.message || "Registration failed. Please try again.");
            console.error("Registration failed:", error);
        } finally {
            setLoading(false);
        }
    }, [router, email, password, verificationCode]);





    const handleGetCode = async () => {
        setCodeLoading(true);
        setErrorMessage("");

        if (!email) {
            setErrorMessage("Email is required to get the verification code.");
            setCodeLoading(false);
            return;
        }


        try {
            await axios.post(`${API_BASE_URL}/auth/get-code`, { email });
            console.log("Verification code sent!");
        } catch (error) {
            setErrorMessage(error.response?.data?.message || "GetCode failed. Please try again.");
            console.error("Failed to send verification code:", error);
        } finally {
            setCodeLoading(false);
        }
        setCodeLoading(false);
    };


    const handleConfirmPasswordChange = (e) => {
        const value = e.target.value;
        setConfirmPassword(value);

        if (password.trim() !== value.trim()) {
            setErrorMessage("Password and confirm password do not match.");
        } else {
            setErrorMessage(""); // 清除错误消息
        }
    };

    const renderForm = (
        <Box className="register-form">
            <TextField
                fullWidth
                name="email"
                label="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={!!errorMessage && errorMessage.toLowerCase().includes("email")}
                helperText={errorMessage.toLowerCase().includes("email") ? errorMessage : ""}
                slotProps={{
                    inputLabel: { shrink: true }
                }}
                className="register-textfield"
            />

            <TextField
                fullWidth
                name="password"
                label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type={showPassword ? "text" : "password"}
                error={!!errorMessage && errorMessage.toLowerCase().includes("password")}
                helperText={errorMessage.toLowerCase().includes("password") ? errorMessage : ""}
                slotProps={{
                    inputLabel: { shrink: true },
                    input: {
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton
                                    onClick={() => setShowPassword(!showPassword)}
                                    edge="end"
                                    className="register-icon-button"
                                >
                                    <Iconify icon={showPassword ? "solar:eye-bold" : "solar:eye-closed-bold"} />
                                </IconButton>
                            </InputAdornment>
                        )
                    }
                }}
            />

            <TextField
                fullWidth
                name="confirmPassword"
                label="Confirm Password"
                value={confirmPassword}
                onChange={handleConfirmPasswordChange}
                type={showConfirmPassword ? "text" : "password"}
                error={!!errorMessage && errorMessage.toLowerCase().includes("confirm password")}
                helperText={errorMessage.toLowerCase().includes("confirm password") ? errorMessage : ""}
                slotProps={{
                    inputLabel: { shrink: true },
                    input: {
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    edge="end"
                                    className="register-icon-button"
                                >
                                    <Iconify icon={showConfirmPassword ? "solar:eye-bold" : "solar:eye-closed-bold"} />
                                </IconButton>
                            </InputAdornment>
                        )
                    }
                }}
            />

            <Box display="flex" alignItems="center" gap={1} className="verification-container">
                <TextField
                    fullWidth
                    name="verificationCode"
                    label="Verification Code"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    error={!!errorMessage && errorMessage.toLowerCase().includes("verification code")}
                    helperText={errorMessage.toLowerCase().includes("verification code") ? errorMessage : ""}
                    slotProps={{
                        inputLabel: { shrink: true }
                    }}
                    className="register-textfield"
                />
                <LoadingButton
                    onClick={handleGetCode}
                    loading={codeLoading}
                    variant="outlined"
                    className="get-code-button"
                >
                    Get Code
                </LoadingButton>
            </Box>

            <LoadingButton
                fullWidth
                size="large"
                type="submit"
                color="inherit"
                variant="contained"
                onClick={handleRegister}
                loading={loading}
                className="register-button"
            >
                Register
            </LoadingButton>
        </Box>
    );

    return (
        <div className="relative-container">
            <Box className="register-header">
                <Typography variant="h5">Register</Typography>
                <Typography variant="body2" color="text.secondary">
                    Already have an account?
                    <Link to={"/login"} variant="subtitle2" sx={{ ml: 0.5 }}>
                        Sign in
                    </Link>
                </Typography>
            </Box>

            {renderForm}

            <Divider sx={{ my: 3, '&::before, &::after': { borderTopStyle: 'dashed' } }}>
                <Typography
                    variant="overline"
                    sx={{ color: 'text.secondary', fontWeight: 'fontWeightMedium' }}
                >
                    OR
                </Typography>
            </Divider>

            {/*<Box className="register-social-icons">*/}
            {/*    <IconButton color="inherit">*/}
            {/*        <Iconify icon="logos:google-icon" />*/}
            {/*    </IconButton>*/}
            {/*    <IconButton color="inherit">*/}
            {/*        <Iconify icon="eva:github-fill" />*/}
            {/*    </IconButton>*/}
            {/*    <IconButton color="inherit">*/}
            {/*        <Iconify icon="ri:twitter-x-fill" />*/}
            {/*    </IconButton>*/}
            {/*</Box>*/}
        </div>
    );
}

export default Signup;