import express from 'express';
import {createServer} from 'https';
import {Server} from 'socket.io';
import session from 'express-session';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import oauth from './routes/oauth.mjs';
import request from './routes/request.mjs';
import cors from 'cors';
import {readFileSync} from 'fs';
import nodemailer from 'nodemailer';
import crypto from 'crypto';
import validator from "validator";
import {genSalt, hash, compare} from "bcrypt";
import {parse, serialize} from "cookie";
import finnhub from 'finnhub';
import yahooFinance from 'yahoo-finance2';
import axios from 'axios';


import UserModel from "./Model/User.mjs";
import VerificationModel from "./Model/Verification.mjs";
import Stock from './Model/Stock.mjs';
import StockForUsers from './Model/StockForUsers.mjs';
import FavouriteStock from './Model/FavouriteStock.mjs';
import ChatMessage from './Model/ChatMessage.mjs';
import UserFriends from './Model/UserFriends.mjs';
import UserFriendsPending from './Model/UserFriendsPending.mjs'

dotenv.config();

const app = express();


const PORT = process.env.PORT || 5001;
const finnHub_api_key = finnhub.ApiClient.instance.authentications['api_key'];
finnHub_api_key.apiKey = process.env.FINNHUB_API_KEY;
const finnHubClient = new finnhub.DefaultApi();
app.use(express.json());

const privateKey = readFileSync('server.key');
const certificate = readFileSync('server.crt');
const config = {
    key: privateKey,
    cert: certificate
};


const server = createServer(config, app);
const sessionMiddleware = session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true,
        secure: true,
        maxAge: 3600000,
        sameSite: 'lax',
    },
});

const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL,
        methods: ["GET", "POST"],
        credentials: true,
    },
});

io.use((socket, next) => {
    const req = socket.request;

    // Attempt to retrieve session ID from client
    const sessionId = socket.handshake.auth.sessionId;
    if (sessionId) {
        req.sessionID = sessionId;
    }

    sessionMiddleware(req, {}, (err) => {
        if (err) {
            console.error("Session middleware error:", err);
            return next(new Error("Unauthorized"));
        }

        if (!req.session?.username) {
            console.error("User not authenticated. No username in session.");
            return next(new Error("User not authenticated"));
        }

        // Attach the username to the socket
        socket.username = req.session.username;

        next();
    });
});



const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.DEVELOPER_EMAIL,
        pass: process.env.DEVELOPER_EMAIL_PASSWORD,
    }
});

app.use(cors({
    origin: process.env.FRONTEND_URL,
    optionsSuccessStatus: 200,
    credentials: true,
    // methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    // allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.options('*', cors());

mongoose.connect(process.env.MONGODB_URL)
    .then(() => {
        console.log("Successfully connected Mongodb")
    })
    .catch(() => {
        console.log("Failed connection")
    });
const existingPending = await UserFriendsPending.findOne({
    user: 'delun.alan.sun@gmail.com',
    'pendingRequests.from': 'delun.sun@mail.utoronto.ca',
    'pendingRequests.status': 'pending'
});
/*
if (!existingPending){
    const newPending = new UserFriendsPending({
        user: 'delun.alan.sun@gmail.com',
        pendingRequests: [{
            from: 'delun.sun@mail.utoronto.ca',
            status: 'pending'
        }]
    });
    await newPending.save();
}
*/
app.use(sessionMiddleware);

app.use(`/oauth`, oauth);
app.use(`/request`, request);

app.use(function (req, res, next) {
    req.username = req.session.username ? req.session.username : null;
    console.log("HTTPS request", req.username, req.method, req.url, req.body);
    next();
});

const isAuthenticated = function (req, res, next) {
    // console.log("Session data:", req.session);
    if (!req.session.username) return res.status(401).end("access denied");
    next();
};


app.use(function (req, res, next) {
    console.log("HTTPS request", req.method, req.url, req.body);
    next();
});

async function sendVerificationCode(email, code) {
    const mailOptions = {
        from: process.env.DEVELOPER_EMAIL,
        to: email,
        subject: 'Verification Code',
        text: `Your verification code is ${code}`
    };

    const sendMail = () => {
        return new Promise((resolve, reject) => {
            transporter.sendMail(mailOptions, function (error, info) {
                if (error) {
                    reject(error);
                } else {
                    resolve(info);
                }
            });
        });
    }

    try {
        await sendMail();

        const existingEmail = await VerificationModel.findOne({email: email});
        if (!existingEmail) {
            await VerificationModel.create({email: email, code: code});
        } else {
            await VerificationModel.updateOne({email: email}, {code: code});
        }
    } catch (error) {
        console.log("Failed to send verification code", error);
    }

}

app.post("/api/auth/get-code", async (req, res) => {
    const email = req.body.email;
    console.log("Email:", email);
    if (!validator.isEmail(email)) {
        res.status(400).send("Invalid email");
        return;
    }

    const code = crypto.randomInt(100000, 999999).toString();
    console.log("Verification code:", code);
    try {
        await sendVerificationCode(email, code);
        res.status(200).send("Verification code sent");
    } catch (error) {
        console.log("Failed to send verification code", error);
        res.status(500).send("Internal error");
    }
});

const checkEmail = function (req, res, next) {
    if (!validator.isEmail(req.body.email)) {
        res.status(400).send("Invalid email");
        return;
    }
    next();
}

app.post("/api/auth/register", checkEmail, async function (req, res) {
    const email = req.body.email;
    const password = req.body.password;
    const code = req.body.verificationCode;

    if (!validator.isNumeric(code) || code.length !== 6) {
        res.status(400).send("Invalid verification code");
        return;
    }

    try {
        // Using await with findOne, and removing the callback
        const verification = await VerificationModel.findOne({email: email, code: code});
        if (!verification) {
            res.status(400).send("Invalid verification code");
            return;
        }

        // Delete the verification code once it is verified
        await verification.deleteOne();

        // Check if the user already exists
        const existingUser = await UserModel.findOne({email: email});
        if (existingUser) {
            res.status(400).send("Email already registered");
            return;
        }

        // Generate a salt and hash the password
        const salt = await genSalt(10);
        const hashedPassword = await hash(password, salt);

        // Create a new user
        await UserModel.create({email: email, password: hashedPassword});
        req.session.username = email;
        const userFriendInitialize = await UserFriends.create({user: email, friends: []});
        io.emit('rankingUpdated');
        res.status(200).send("User created");
    } catch (error) {
        console.log("Internal error:", error);
        res.status(500).send("Internal error");
    }
});

app.post("/api/auth/ResetPassword", checkEmail, async function (req, res) {
    const email = req.body.email;
    const password = req.body.password;
    const code = req.body.verificationCode;

    if (!validator.isNumeric(code) || code.length !== 6) {
        res.status(400).send("Invalid verification code");
        return;
    }

    try {
        // Using await with findOne, and removing the callback
        const verification = await VerificationModel.findOne({email: email, code: code});
        if (!verification) {
            res.status(400).send("Invalid verification code");
            return;
        }

        // Delete the verification code once it is verified
        await verification.deleteOne();

        // Check if the user already exists
        const existingUser = await UserModel.findOne({email: email});
        if (existingUser) {
            // Generate a salt and hash the password
            const salt = await genSalt(10);
            const hashedPassword = await hash(password, salt);

            // Create a new user
            await UserModel.updateOne({email: email, password: hashedPassword});
            res.status(200).send("Password updated");
        }
        res.status(400).send("Email not registered");
    } catch (error) {
        console.log("Internal error:", error);
        res.status(500).send("Internal error");
    }
});


app.post("/api/auth/signin", checkEmail, async function (req, res) {
    const email = req.body.email;
    const password = req.body.password;

    try {
        // Use await with findOne and remove the callback
        const user = await UserModel.findOne({email: email});
        if (!user) {
            res.status(400).send("Email not registered");
            return;
        }

        // Use await with bcrypt's compare to handle it asynchronously
        const isMatch = await compare(password, user.password);
        if (!isMatch) {
            res.status(400).send("Incorrect password");
            return;
        }

        // Set session and cookie if authentication is successful
        req.session.username = email;
        // res.setHeader(
        //     "Set-Cookie",
        //     serialize("username", email, {
        //         path: "/",
        //         maxAge: 60 * 60 * 24 * 7,
        //         httpOnly: false,
        //         secure: true,
        //         sameSite: "none",
        //     })
        // );
        await UserModel.updateOne({email: email}, {status: "online"});
        res.status(200).send("Signin successful");
    } catch (error) {
        console.log("Internal error:", error);
        res.status(500).send("Internal error");
    }
});


app.post('/api/logout', async (req, res) => {
    if (req.session) {
        await UserModel.updateOne({email: req.session.username}, {status: "offline"});
        req.session.destroy((err) => {
            if (err) {
                console.error('Error destroying session:', err);
                return res.status(500).json({error: 'Failed to log out. Please try again.'});
            }
            res.clearCookie('connect.sid');
            return res.status(200).json({message: 'Logged out successfully.'});
        });
    } else {
        return res.status(400).json({error: 'No active session found.'});
    }
});

app.post('/api/stock/purchase', isAuthenticated, async (req, res) => {

    const {symbol, volume} = req.body;
    const user = req.username;

    if (!symbol || !volume) {
        return res.status(400).json({error: 'Symbol, buyPrice, and volume are required'});
    }

    try {

        const buyPrice = await new Promise((resolve, reject) => {
            finnHubClient.quote(symbol, (error, data) => {
                if (error) return reject('Failed to retrieve stock price');
                resolve(data.c); // 'c' is the current price
            });
        });

        const stock = await Stock.findOne({stockCode: symbol});
        if (!stock) {
            return res.status(404).json({error: 'Stock not found'});
        }

        const totalCost = buyPrice * volume;

        const userAccount = await UserModel.findOne({email: user});
        if (!userAccount) {
            return res.status(404).json({error: 'User not found'});
        }

        if (userAccount.account < totalCost) {
            return res.status(400).json({error: 'Insufficient funds'});
        }

        const newAccountBalance = userAccount.account - totalCost;
        await UserModel.updateOne({email: user}, {account: newAccountBalance});

        const newStock = await StockForUsers.findOne({stockCode: symbol, user: user});
        if (newStock) {
            newStock.volume += volume;
            newStock.totalCost += totalCost;
            await newStock.save();
        } else {
            await StockForUsers.create({user: user, stockCode: symbol, totalCost, volume});
        }
        io.emit('rankingUpdated');
        res.status(200).json({message: 'Stock purchased successfully'});

    } catch (error) {
        console.error('Error purchasing stock:', error);
        res.status(500).json({error: 'Internal server error'});
    }
});

app.post('/api/stock/sell', isAuthenticated, async (req, res) => {

    const {symbol, volume} = req.body;
    const user = req.username;

    if (!symbol || !volume) {
        return res.status(400).json({error: 'Symbol and volume are required'});
    }

    try {

        const sellPrice = await new Promise((resolve, reject) => {
                finnHubClient.quote(symbol, (error, data) => {
                    if (error) return reject('Failed to retrieve stock price');
                    resolve(data.c); // 'c' is the current price
                });
            }
        );

        const stock = await Stock.findOne({stockCode: symbol});
        if (!stock) {
            return res.status(404).json({error: 'Stock not found'});
        }


        const userStock = await StockForUsers.findOne({user: user, stockCode: symbol});
        if (!userStock) {
            return res.status(404).json({error: 'Stock not found'});
        }

        if (userStock.volume < volume) {
            return res.status(400).json({error: 'Insufficient stock volume'});
        }

        const totalSale = sellPrice * volume;
        const userAccount = await UserModel.findOne({email: user});
        const newAccountBalance = userAccount.account + totalSale;
        await UserModel.updateOne({
            email: user
        }, {
            account: newAccountBalance
        });

        if (userStock.volume === volume) {
            await userStock.deleteOne();
        } else {
            userStock.volume -= volume;
            userStock.totalCost -= totalSale;
            await userStock.save();
        }
        io.emit('rankingUpdated');
        res.status(200).json({message: 'Stock sold successfully'});

    } catch (error) {
        console.error('Error selling stock:', error);
        res.status(500).json({error: 'Internal server error'});
    }
});

// FAVOURITE STOCKS

app.post('/api/stock/favourites', isAuthenticated, async (req, res) => {
    const {symbol} = req.body;
    if (!symbol) {
        return res.status(400).json({error: 'Symbol is required'});
    }
    try {
        const result = await yahooFinance.quote(symbol);
        if (!result) {
            return res.status(404).json({error: 'Stock not found'});
        }
        const companyName = result.longName || result.shortName || "Unknown company name";

        const stock = await Stock.findOne({stockCode: symbol});
        if (!stock) {
            await Stock.create({stockCode: symbol, stockCompanyName: companyName});
        }
        const user = req.username;
        const favouriteStock = await FavouriteStock.findOne({stockCode: symbol});
        if (!favouriteStock) {
            await FavouriteStock.create({stockCode: symbol, stockCompanyName: companyName, subscriptionUsers: [user]});
        } else {
            if (!favouriteStock.subscriptionUsers.includes(user)) {
                favouriteStock.subscriptionUsers.push(user);
                await favouriteStock.save();
            }
        }
        res.status(200).json({stock: {stockCode: symbol, stockCompanyName: companyName}});
    } catch (error) {
        console.error('Error adding to favourites:', error);
        res.status(500).json({error: 'Internal server error'});
    }
});

app.delete('/api/stock/favourites/:symbol', isAuthenticated, async (req, res) => {
    const {symbol} = req.params;

    if (!symbol) {
        return res.status(400).json({error: 'Symbol is required'});
    }

    try {
        // Ensure username is available
        const user = req.username;
        if (!user) {
            return res.status(401).json({error: 'Unauthorized request'});
        }

        const favouriteStock = await FavouriteStock.findOne({stockCode: symbol});

        if (!favouriteStock) {
            return res.status(404).json({error: 'Stock not found'});
        }

        if (!favouriteStock.subscriptionUsers.includes(user)) {
            return res.status(400).json({error: 'Stock not in favourites'});
        }

        // Remove user from the subscription list
        favouriteStock.subscriptionUsers = favouriteStock.subscriptionUsers.filter((u) => u !== user);
        await favouriteStock.save();

        // Return the deleted stock code in the response
        res.status(200).json({message: 'Removed from favourites successfully', stockCode: symbol});
    } catch (error) {
        console.error('Error removing from favourites:', error);
        res.status(500).json({error: 'Internal server error'});
    }
});


app.get('/api/stock/favourites', isAuthenticated, async (req, res) => {
    try {
        const user = req.username;
        const favouriteStocks = await FavouriteStock.find({subscriptionUsers: user});
        if (!favouriteStocks.length) {
            return res.status(404).json({error: 'No favourite stocks found'});
        }
        res.status(200).json({data: favouriteStocks});
    } catch (error) {
        console.error('Error fetching favourite stocks:', error);
        res.status(500).json({error: 'Internal server error'});
    }
});

app.get('/api/stock/favourites/checkSymbol/:symbol', isAuthenticated, async (req, res) => {
    const {symbol} = req.params;
    try {
        const favouriteStock = await yahooFinance.quote(symbol);
        if (!favouriteStock || Object.keys(favouriteStock).length === 0) {
            return res.status(200).json({exists: false}); // Return false if the stock is not found
        }
        res.status(200).json({exists: true}); // Return true if the stock exists
    } catch (error) {
        console.error('Error fetching favourite stock:', error);
        res.status(500).json({error: 'Internal server error'});
    }
});


// STOCK API

// GET /api/stock/quote?symbol=XXX
app.get('/api/stock/quote', isAuthenticated, (req, res) => {
    const {symbol} = req.query;

    if (!symbol) {
        return res.status(400).json({error: 'Symbol parameter is required'});
    }

    finnHubClient.quote(symbol, (error, data, response) => {
        if (error) {
            return res.status(500).json({error: 'Failed to retrieve data'});
        }
        res.status(200).json(data);
    });
});

const fetchStockPrice = async (symbol) => {
    return new Promise((resolve, reject) => {
        finnHubClient.quote(symbol, (error, data, response) => {
            if (error) {
                console.error(`FinnHub API error for ${symbol}:`, error.message);
                return reject(new Error(`Failed to retrieve data for symbol: ${symbol}`));
            }
            if (!data || typeof data.c !== 'number') {
                console.error(`Invalid data received for ${symbol}:`, data);
                return reject(new Error(`Invalid data for symbol: ${symbol}`));
            }
            resolve(data.c); // 'c' represents the current price
        });
    });
};
// GET /api/stock/companyProfile2?symbol=XXX
app.get('/api/stock/companyProfile2', isAuthenticated, (req, res) => {
    const {symbol} = req.query;

    if (!symbol) {
        return res.status(400).json({error: 'Symbol parameter is required'});
    }

    finnHubClient.companyProfile2({symbol}, (error, data, response) => {
        if (error) {
            return res.status(500).json({error: 'Failed to retrieve data'});
        }
        res.status(200).json(data);
    });
});

// GET /api/stock/companyNews?symbol=XXX&from=YYYY-MM-DD&to=YYYY-MM-DD
app.get('/api/stock/companyNews', isAuthenticated, (req, res) => {
    const {symbol, from, to} = req.query;
    if (!symbol) {
        return res.status(400).json({error: 'Symbol parameter is required'});
    }
    if (!from || !to) {
        return res.status(400).json({error: 'From and to parameters are required'});
    }

    finnHubClient.companyNews(symbol, from, to, (error, data, response) => {
        if (error) {
            return res.status(500).json({error: 'Failed to retrieve data'});
        }
        const limitedData = Array.isArray(data) ? data.slice(0, 5) : [];
        res.status(200).json(limitedData);
    });
});

// GET /api/stock/earnings?symbol=XXX  Get company historical quarterly earnings surprise going back to 2000.
app.get('/api/stock/earnings', isAuthenticated, (req, res) => {
    const {symbol} = req.query;
    if (!symbol) {
        return res.status(400).json({error: 'Symbol parameter is required'});
    }

    finnHubClient.companyEarnings(symbol, {limit: 5}, (error, data, response) => {
        if (error) {
            return res.status(500).json({error: 'Failed to retrieve data'});
        }
        res.status(200).json(data);
    });
});

// GET /api/stock/news?category=XXX
app.get('/api/stock/news', isAuthenticated, (req, res) => {
    finnHubClient.marketNews("general", {}, (error, data, response) => {
        if (error) {
            return res.status(500).json({error: 'Failed to retrieve data'});
        }
        res.status(200).json(data);
    });
});

// GET /api/stock/recommendation?symbol=XXX
app.get('/api/stock/recommendation', isAuthenticated, (req, res) => {
    const {symbol} = req.query;
    if (!symbol) {
        return res.status(400).json({error: 'Symbol parameter is required'});
    }

    finnHubClient.recommendationTrends(symbol, (error, data, response) => {
        if (error) {
            return res.status(500).json({error: 'Failed to retrieve data'});
        }
        res.status(200).json(data);
    });
});


app.get('/api/getStocks', isAuthenticated, async (req, res) => {
    try {
        const stocks = await Stock.find();
        return res.status(200).json({data: stocks});
    } catch (error) {
        console.error('Error fetching stocks:', error);
        res.status(500).send('Error fetching stocks');
    }
});


app.get('/api/getUserStocks/', isAuthenticated, async (req, res) => {
    try {
        const userId = req.session.username;

        if (!userId) {
            return res.status(400).json({error: 'User ID is required'});
        }

        const userStocks = await StockForUsers.find({user: userId});
        // console.log("User stocks:", userStocks);

        if (!userStocks.length) {
            return res.status(404).json({error: 'No stocks found for this user.'});
        }

        return res.status(200).json({data: userStocks});
    } catch (error) {
        console.error('Error fetching user stocks:', error);
        res.status(500).send('Error fetching user stocks');
    }
});


app.get('/api/UserInfo/', isAuthenticated, async (req, res) => {
    try {
        const username = req.session.username;

        const user = await UserModel.findOne({email: username});

        if (!user) {
            return res.status(404).json({error: 'User not found.'});
        }

        const userInfo = {
            email: user.email,
            userName: user.userName,
            account: user.account,
            password: user.password,
            avatar: user.avatar
        };

        res.status(200).json({data: userInfo});
    } catch (error) {
        console.error('Error fetching user info:', error);
        res.status(500).json({error: 'Internal server error.'});
    }
});

// app.get('/api/user/financials', isAuthenticated, async (req, res) => {
//     try {
//         const userId = req.session.username;
//         if (!userId) {
//             return res.status(400).json({ error: 'User ID is required' });
//         }
//         const userStocks = await StockForUsers.find({ user: userId });
//         const totalSpent = userStocks.reduce((sum, stock) => sum + stock.buyPrice * stock.volume, 0);
//         const user = await UserModel.findOne({ email: userId });
//         if (!user) {
//             return res.status(404).json({ error: 'User not found.' });
//         }
//         const remainingBalance = user.account - totalSpent;
//         user.account = remainingBalance;
//         await user.save();
//         res.status(200).json({
//             data: {
//                 totalSpent: totalSpent.toFixed(2),
//                 remainingBalance: remainingBalance.toFixed(2),
//             },
//         });
//     } catch (error) {
//         console.error('Error calculating or updating user financials:', error);
//         res.status(500).json({ error: 'Internal server error' });
//     }
// });

// async function getHistoricalData(symbol) {
//     const result = await yahooFinance.historical(symbol, { period1: '2024-11-01', period2: '2024-11-07' });
//     console.log(result);
// }
//
// getHistoricalData('AAPL');  // Fetches historical data for Apple (AAPL)


// const companySymbols = [
//     'AAPL','GOOGL', 'AMZN', 'MSFT', 'TSLA', 'FB', 'NVDA', 'V', 'JPM', 'JNJ',
//     'WMT', 'PG', 'DIS', 'MA', 'HD', 'VZ', 'UNH', 'PYPL', 'NFLX', 'ADBE'
// ];

// async function fetchAndSaveCompanies() {
//     console.log("start...");
//     for (const symbol of companySymbols) {
//         try {
//             await new Promise((resolve, reject) => {
//                 finnHubClient.companyProfile2({ symbol }, async (error, data) => {
//                     if (error) {
//                         console.error(`拿不到数据: ${symbol}`, error);
//                         return reject(error);
//                     }

//                     console.log(`拿到了: ${data.name}`);
//                     const company = new Stock({
//                         stockCode: data.ticker,
//                         stockCompanyName: data.name,
//                     });

//                     try {
//                         await company.save();
//                         console.log(`保存了: ${data.name}`);
//                     } catch (dbError) {
//                         console.error(`没保存: ${data.name}`, dbError);
//                     }

//                     resolve();
//                 });
//             });
//         } catch (error) {
//             console.error(`${symbol}错误`, error);
//         }
//     }

//     console.log('所有保存');
//     mongoose.connection.close();
// }

// fetchAndSaveCompanies();

// Define an endpoint to get stock data in given period for a given symbol
// GET /api/stocks/history/:symbol?time=XXX
app.get('/api/stocks/history/:symbol', isAuthenticated, async (req, res) => {
    const {symbol} = req.params;
    const {time} = req.query;

    try {
        const now = new Date();
        let period1, interval;

        if (time === 'month') {
            const oneMonthAgo = new Date();
            oneMonthAgo.setMonth(now.getMonth() - 1); // One month before today
            period1 = oneMonthAgo.toISOString();
            interval = '1d'; // Daily data points
        } else if (time === 'week') {
            const oneWeekAgo = new Date();
            oneWeekAgo.setDate(now.getDate() - 7); // One week before today
            period1 = oneWeekAgo.toISOString();
            interval = '90m'; // Half-day data points
        } else if (time === 'day') {
            const twoHoursAgo = new Date();
            twoHoursAgo.setHours(now.getHours() - 3); // Two hours before now
            period1 = twoHoursAgo.toISOString();
            interval = '5m'; // Per-minute data points
        } else {
            return res.status(400).json({error: 'Invalid time parameter'});
        }

        const options = {
            period1: Math.floor(new Date(period1).getTime() / 1000), // Convert to UNIX timestamp
            period2: Math.floor(now.getTime() / 1000),              // Convert to UNIX timestamp
            interval: interval,
        };

        const result = await yahooFinance.chart(symbol, options);

        // Format the data for the frontend
        const formattedData = result.quotes.map(quote => ({
            date: quote.date,
            open: quote.open,
            high: quote.high,
            low: quote.low,
            close: quote.close,
            volume: quote.volume,
        }));

        res.json({quotes: formattedData});
    } catch (error) {
        console.error('Error fetching stock data:', error);
        res.status(500).json({error: 'Failed to fetch stock data'});
    }
});


// websocket stock trend
// const finnhubWs = new WebSocket(`wss://ws.finnhub.io?token=${process.env.WS_FRONTEND_KEY}`);
// const subscriptions = new Map(); // Map<symbol, Set<username>>

// // Handle Finnhub messages centrally
// finnhubWs.on('message', (message) => {
//     const data = JSON.parse(message);

//     if (data.type === 'trade') {
//         data.data.forEach((trade) => {
//             const symbol = trade.s;
//             const price = trade.p;

//             // Broadcast price updates to all subscribed clients for the symbol
//             if (subscriptions.has(symbol)) {
//                 subscriptions.get(symbol).forEach((clientWs) => {
//                     if (clientWs.readyState === WebSocket.OPEN) {
//                         clientWs.send(JSON.stringify({price}));
//                     }
//                 });
//             }
//         });
//     }
// });

// finnhubWs.on('open', () => console.log('Connected to Finnhub WebSocket.'));
// finnhubWs.on('close', () => console.log('Finnhub WebSocket closed.'));
// finnhubWs.on('error', (err) => console.error('Finnhub WebSocket error:', err));

// // Handle WebSocket route for client connections
// app.ws('/ws/stock', (ws, req) => {
//     sessionMiddleware(req, {}, async () => {
//         console.log('WebSocket connection received');
//         const {symbol} = req.query;
//         const username = req.session.username; // Now accessible

//         if (!username) {
//             ws.send(JSON.stringify({error: 'User not authenticated'}));
//             ws.close();
//             return;
//         }

//         // Add client WebSocket to the subscription list for the symbol
//         if (!subscriptions.has(symbol)) {
//             subscriptions.set(symbol, new Set());
//             // Subscribe Finnhub WebSocket to this symbol
//             finnhubWs.send(JSON.stringify({type: 'subscribe', symbol}));
//         }
//         subscriptions.get(symbol).add(ws);

//         console.log(`User ${username} subscribed to ${symbol}`);
//         console.log('Current subscriptions:', subscriptions);

//         // Handle client WebSocket closure
//         ws.on('close', () => {
//             console.log(`User ${username} unsubscribed from ${symbol}`);
//             if (subscriptions.has(symbol)) {
//                 const clients = subscriptions.get(symbol);
//                 clients.delete(ws);

//                 // If no clients are watching, unsubscribe from Finnhub
//                 if (clients.size === 0) {
//                     subscriptions.delete(symbol);
//                     finnhubWs.send(JSON.stringify({type: 'unsubscribe', symbol}));
//                     console.log(`No users watching ${symbol}. Unsubscribed.`);
//                 }
//             }
//         });
//     });
// });

// websocket real time chatting with friends
app.get('/api/friends', isAuthenticated, async (req, res) => {
    try {
        const username = req.session.username;
        const friendsData = await UserFriends.findOne({user: username});

        if (!friendsData) {
            return res.status(404).json({error: 'Friends not found'});
        }

        // Find corresponding user details for each friend
        const friendEmails = friendsData.friends;
        const friendDetails = await UserModel.find(
            {email: {$in: friendEmails}},
            'email userName avatar status' // Only fetch these fields
        );

        res.status(200).json({data: friendDetails});
    } catch (error) {
        console.error('Error fetching friends:', error);
        res.status(500).json({error: 'Internal server error'});
    }
});
// index.mjs (continued)

// Get Pending Friend Requests
app.get('/api/friends/pending', isAuthenticated, async (req, res) => {
    const userUsername = req.session.username;

    try {
        const pending = await UserFriendsPending.findOne({ user: userUsername });

        const filteredPending = pending ? pending.pendingRequests.filter(req => req.status === 'pending') : [];

        res.status(200).json({ pendingRequests: filteredPending });
    } catch (err) {
        console.error('Error fetching pending friend requests:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
});

app.post('/api/friends/request', isAuthenticated, async (req, res) => {
    const {toUserName} = req.body;
    if (!toUserName){
        return res.status(400).json({error: "Username is required"});
    }
    const fromUserName = req.session.username;
    try{
        const targetUser = await UserModel.findOne({ email: toUserName });
        if (!targetUser){
            return res.status(400).json({error: "No user"});
        }
        const fromUserFriends = await UserFriends.findOne({ user: fromUserName });
        if (fromUserFriends && fromUserFriends.friends.includes(toUserName)) {
            return res.status(400).json({ error: 'You are already friends with this user.' });
        }
        const targetPending = await UserFriendsPending.findOne({ user: toUserName });
        //if (targetPending && targetPending.pendingRequests.some(req => req.from === fromUserName)) {
            //return res.status(400).json({ error: 'Friend request already sent.' });
        //}
        if (!targetPending) {
            const newPending = new UserFriendsPending({
                user: toUserName,
                pendingRequests: [{
                    from: fromUserName,
                    status: 'pending'
                }]
            });
            await newPending.save();
        } else {
            targetPending.pendingRequests.push({
                from: fromUserName,
                status: 'pending'
            });
            await targetPending.save();
        }
        io.to(toUserName).emit('friendRequestReceived', {
            from: fromUserName,
            fromUserName: fromUserName
        });
    }catch(err){
        console.error("Error sending friend requests", err);
        return res.status(500).json({error: "Internal Server error"});
    }
});


// Accept Friend Request
app.post('/api/friends/accept', isAuthenticated, async (req, res) => {
    const { fromUsername } = req.body;

    if (!fromUsername) {
        return res.status(400).json({ error: 'fromUsername is required.' });
    }

    const toUsername = req.session.username;

    try {
        const pending = await UserFriendsPending.findOne({ user: toUsername });
        if (!pending) {
            return res.status(404).json({ error: 'No pending friend requests found.' });
        }

        const requestIndex = pending.pendingRequests.findIndex(req => req.from === fromUsername && req.status === 'pending');

        if (requestIndex === -1) {
            return res.status(404).json({ error: 'No pending friend request from this user.' });
        }

        // Update the request status to 'accepted'
        pending.pendingRequests[requestIndex].status = 'accepted';
        await pending.save();

        // Add each user to the other's friends list
        const [fromUserFriends, toUserFriends] = await Promise.all([
            UserFriends.findOneAndUpdate(
                { user: fromUsername },
                { $addToSet: { friends: toUsername } },
                { new: true, upsert: true }
            ),
            UserFriends.findOneAndUpdate(
                { user: toUsername },
                { $addToSet: { friends: fromUsername } },
                { new: true, upsert: true }
            )
        ]);

        // Emit real-time notifications to both users
        io.to(fromUsername).emit('friendRequestAccepted', {
            user: toUsername,
            userName: toUsername
        });

        io.to(toUsername).emit('friendRequestAccepted', {
            user: fromUsername,
            userName: fromUsername
        });

        res.status(200).json({ message: 'Friend request accepted.' });
    } catch (err) {
        console.error('Error accepting friend request:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
});

// Reject Friend Request
app.post('/api/friends/reject', isAuthenticated, async (req, res) => {
    const { fromUsername } = req.body;

    if (!fromUsername) {
        return res.status(400).json({ error: 'fromUsername is required.' });
    }

    const toUsername = req.session.username;

    try {
        // Find the pending request
        const pending = await UserFriendsPending.findOne({ user: toUsername });
        if (!pending) {
            return res.status(404).json({ error: 'No pending friend requests found.' });
        }

        const requestIndex = pending.pendingRequests.findIndex(req => req.from === fromUsername && req.status === 'pending');

        if (requestIndex === -1) {
            return res.status(404).json({ error: 'No pending friend request from this user.' });
        }

        // Update the request status to 'rejected'
        pending.pendingRequests[requestIndex].status = 'rejected';
        await pending.save();

        // Emit real-time notification to the requester
        io.to(fromUsername).emit('friendRequestRejected', {
            user: toUsername,
            userName: toUsername
        });

        res.status(200).json({ message: 'Friend request rejected.' });
    } catch (err) {
        console.error('Error rejecting friend request:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
});


// Remove Friend
app.post('/api/friends/remove', isAuthenticated, async (req, res) => {
    const { friendUsername } = req.body;

    if (!friendUsername) {
        return res.status(400).json({ error: 'friendUsername is required.' });
    }

    const userUsername = req.session.username;

    try {
        // Remove the friend from the user's friends list
        const [updatedUserFriends, updatedFriendFriends] = await Promise.all([
            UserFriends.findOneAndUpdate(
                { user: userUsername },
                { $pull: { friends: friendUsername } },
                { new: true }
            ),
            UserFriends.findOneAndUpdate(
                { user: friendUsername },
                { $pull: { friends: userUsername } },
                { new: true }
            )
        ]);

        // Emit real-time notifications to both users
        io.to(userUsername).emit('friendRemoved', {
            friendUsername,
            message: 'You have removed a friend.'
        });

        io.to(friendUsername).emit('friendRemoved', {
            user: userUsername,
            message: 'A friend has removed you.'
        });

        res.status(200).json({ message: 'Friend removed successfully.' });
    } catch (err) {
        console.error('Error removing friend:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
});

// Search Users Endpoint
app.get('/api/users/search', isAuthenticated, async (req, res) => {
    const { query } = req.query;
    console.log(query);
    if (!query) {
        return res.status(400).json({ error: 'Query parameter is required.' });
    }

    try {
        // Search by username or email (case-insensitive)
        const regex = new RegExp(query, 'i');
        const users = await UserModel.find({
            $or: [
                { userName: { $regex: regex } },
                { email: { $regex: regex } }
            ],
            userName: { $ne: req.session.username } // Exclude self
        }).select('userName email');

        res.status(200).json({ users });
    } catch (err) {
        console.error('Error searching users:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
});

// GET /api/ranking
app.get('/api/ranking', isAuthenticated, async (req, res) => {
    try {
        // Fetch all users
        const users = await UserModel.find({}, 'email userName account').lean();

        // Fetch all users' stocks
        const stocks = await StockForUsers.find({}, 'user stockCode volume').lean();

        // Group stocks by user
        const userStocksMap = {};
        stocks.forEach(stock => {
            const user = stock.user; // Username
            if (!userStocksMap[user]) {
                userStocksMap[user] = [];
            }
            userStocksMap[user].push(stock);
        });
        //console.log(userStocksMap);
        // Collect unique stock symbols
        const uniqueSymbols = Array.from(new Set(stocks.map(stock => stock.stockCode)));
        // Fetch current prices for all unique symbols in parallel using fetchStockPrice
        const pricePromises = uniqueSymbols.map(symbol => fetchStockPrice(symbol));
        const prices = await Promise.all(pricePromises);
        //console.log(prices);
        const symbolPriceMap = {};
        uniqueSymbols.forEach((symbol, index) => {
            symbolPriceMap[symbol] = prices[index];
        });
        //console.log(symbolPriceMap);
        // Calculate total assets for each user
        const userAssets = users.map(user => {
            const username = user.email;
            const account = user.account;
            const userStocks = userStocksMap[username] || [];
            let stocksTotal = 0;
            userStocks.forEach(stock => {
                console.log(stock);
                const price = symbolPriceMap[stock.stockCode] || 0;
                stocksTotal += price * stock.volume;
            });
            const totalAsset = account + stocksTotal;
            return {
                email: user.email,
                userName: username,
                totalAsset: totalAsset
            };
        });

        // Sort users by totalAsset descending
        userAssets.sort((a, b) => b.totalAsset - a.totalAsset);

        res.status(200).json({ ranking: userAssets });
    } catch (err) {
        console.error('Error fetching ranking:', err);
        res.status(500).json({ error: 'Internal server error.' });
    }
});

const chatConnections = new Map(); // Map<username, WebSocket>

// app.ws('/ws/chat', (ws, req) => {

//     sessionMiddleware(req, {}, async () => {

//         const username = req.session.username; // Now accessible
//         if (!username) {
//             ws.send(JSON.stringify({error: 'User not authenticated'}));
//             ws.close();
//             return;
//         }

//         chatConnections.set(username, ws);

//         console.log(`User ${username} connected to chat`);

//         const offlineMessages = await ChatMessage.find({recipient: username, status: 'pending'});
//         offlineMessages.forEach(async (message) => {
//             ws.send(
//                 JSON.stringify({
//                     sender: message.sender,
//                     message: message.message,
//                     timestamp: message.timestamp,
//                 })
//             );
//             message.status = 'delivered';
//             await message.save();
//         });

//         ws.on('message', async (message) => {
//             try {
//                 const data = JSON.parse(message);
//                 if (data.type !== 'message') {
//                     console.log("Invalid message type:", data.type);
//                     return;
//                 }
//                 const recipient = data.recipient;
//                 const messageText = data.message;

//                 if (!recipient || !messageText) {
//                     ws.send(JSON.stringify({error: 'Recipient and message are required'}));
//                     return;
//                 }

//                 if (!chatConnections.has(recipient)) {
//                     await ChatMessage.create({
//                         recipient,
//                         sender: username,
//                         message: messageText,
//                         timestamp: new Date(),
//                         status: 'pending',
//                     });
//                 } else {
//                     chatConnections.get(recipient).send(
//                         JSON.stringify({
//                             sender: username,
//                             message: messageText,
//                             timestamp: new Date(),
//                         })
//                     );
//                 }
//             } catch (error) {
//                 console.log("Error sending message:", error);
//             }
//         });

//         ws.on('close', () => {
//             chatConnections.delete(username);
//             console.log(`User ${username} disconnected from chat`);
//         });
//     });
// });


app.post('/api/UserInfo/update', isAuthenticated, async (req, res) => {
    try {
        const username = req.session.username;
        const {userName} = req.body;

        if (!userName || userName.trim() === "") {
            return res.status(400).json({error: 'Username cannot be empty.'});
        }

        const updatedUser = await UserModel.findOneAndUpdate(
            {email: username},
            {userName: userName.trim()},
            {new: true}
        );

        if (!updatedUser) {
            return res.status(404).json({error: 'User not found.'});
        }

        res.status(200).json({
            message: 'Username updated successfully.',
            data: updatedUser,
        });
    } catch (error) {
        console.error('Error updating username:', error);
        res.status(500).json({error: 'Internal server error.'});
    }
});

app.post('/api/UserInfo/avatar', isAuthenticated, async (req, res) => {
    try {
        const {avatarUrl} = req.body;

        if (!avatarUrl || !/^https?:\/\/.+/.test(avatarUrl)) {
            return res.status(400).json({error: 'Invalid URL.'});
        }

        const username = req.session.username;

        const updatedUser = await UserModel.findOneAndUpdate(
            {email: username},
            {avatar: avatarUrl},
            {new: true}
        );

        if (!updatedUser) {
            return res.status(404).json({error: 'User not found.'});
        }

        res.status(200).json({
            message: 'Avatar URL updated successfully.',
            data: updatedUser,
        });
    } catch (error) {
        console.error('Error updating avatar URL:', error);
        res.status(500).json({error: 'Internal server error.'});
    }
});

// socket io

io.on("connection", (socket) => {
    const username = socket.username;

    console.log(`User connected: ${username}`);

    // Notify other clients about the user's online status
    socket.broadcast.emit("user_status", { username, status: "online" });

    // Handle disconnection
    socket.on("disconnect", () => {
        console.log(`User disconnected: ${username}`);

        // Notify others that the user is offline
        socket.broadcast.emit("user_status", { username, status: "offline" });
    });
});





app.get('/api/stock/ownership', isAuthenticated, async (req, res) => {
    const {stockCode} = req.query;
    const user = req.session.username;

    if (!stockCode) {
        return res.status(400).json({error: 'Stock code is required'});
    }

    try {
        const userStock = await StockForUsers.findOne({user, stockCode});
        const ownsStock = !!userStock;
        res.status(200).json({ownsStock});
    } catch (error) {
        console.error('Error checking stock ownership:', error);
        res.status(500).json({error: 'Internal server error'});
    }
});

server.listen(PORT, function (err) {
    if (err) console.log(err);
    else console.log("HTTPS server on https://localhost:%s", PORT);
});