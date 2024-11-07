import express from 'express';
import { createServer } from 'http';
import session from 'express-session';
import {genSalt, hash, compare} from 'bcrypt';
import validator from "validator";
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import oauth from './routes/oauth.mjs';
import request from './routes/request.mjs';
import cors from 'cors';

dotenv.config();


const app = express();
const port = process.env.PORT || 5001;
app.use(cors({ origin: 'http://localhost:3000' }));

mongoose.connect(process.env.MONGODB_URL)
    .then(() => {
        console.log("Successfully connected Mongodb")
    })
    .catch(() => {
        console.log("Failed connection")
    });

app.use(express.json());
app.use(
    session({
        secret: "uvyjgolhkjguygvkuyg",
        resave: false,
        saveUninitialized: true,
        cookie: {
            httpOnly: true, // prevent the session cookie from being read by Javascript onn the browser
            secure: true, // prevent the cookie to be sent with http, should be set to true when https is enabled
            samesite: "strict", // prevent the cookie from being sent with cross-domain requests, should be set to lax when frontend is served on different domain
        },
    })
);

app.use(`/oauth`, oauth);
app.use(`/request`, request);

app.use(function (req, res, next) {
    req.username = req.session.username? req.session.username : null;
    console.log("HTTP request", req.username, req.method, req.url, req.body);
    next();
});

app.use(function (req, res, next) {
    console.log("HTTP request", req.method, req.url, req.body);
    next();
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});