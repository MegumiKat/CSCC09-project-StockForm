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

export function Signup() {
    const router = useRouter();

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [email, setEmail] = useState("");
    const [verificationCode, setVerificationCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [codeLoading, setCodeLoading] = useState(false);

    const handleRegister = useCallback(async () => {
        setLoading(true);
        if(password !== confirmPassword || password === "" || confirmPassword === ""){
            console.log("Password and confirm password do not match");
            setLoading(false);
            return;
        }
        try {
            const response = await axios.post("http://localhost:5001/api/auth/register", { email, password, verificationCode });
            if (response.status === 200) {
                router.push("/login"); // 注册成功后跳转到登录页面
            }
        } catch (error) {
            console.error("Registration failed:", error);
        } finally {
            setLoading(false);
        }
    }, [router, email, password, verificationCode]);

    const handleGetCode = async () => {
        setCodeLoading(true);
        try {
            await axios.post("http://localhost:5001/api/auth/get-code", { email });
            console.log("Verification code sent!");
        } catch (error) {
            console.error("Failed to send verification code:", error);
        } finally {
            setCodeLoading(false);
        }
        console.log("end");
        setCodeLoading(false);
    };

    const renderForm = (
        <Box className="register-form">
            <TextField
                fullWidth
                name="email"
                label="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                onChange={(e) => setConfirmPassword(e.target.value)}
                type={showConfirmPassword ? "text" : "password"}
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

            <Box className="register-social-icons">
                <IconButton color="inherit">
                    <Iconify icon="logos:google-icon" />
                </IconButton>
                <IconButton color="inherit">
                    <Iconify icon="eva:github-fill" />
                </IconButton>
                <IconButton color="inherit">
                    <Iconify icon="ri:twitter-x-fill" />
                </IconButton>
            </Box>
        </div>
    );
}

export default Signup;