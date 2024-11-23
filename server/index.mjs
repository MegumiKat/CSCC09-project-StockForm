import express from 'express';
import {createServer} from 'https';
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
import expressWs from 'express-ws';
import WebSocket from 'ws';
import yahooFinance from 'yahoo-finance2';

import UserModel from "./Model/User.mjs";
import VerificationModel from "./Model/Verification.mjs";
import Stock from './Model/Stock.mjs';

dotenv.config();

const { app } = expressWs(express());
const PORT = process.env.PORT || 5001;
const finnHub_api_key = finnhub.ApiClient.instance.authentications['api_key'];
finnHub_api_key.apiKey = process.env.FINNHUB_API_KEY;
const finnHubClient = new finnhub.DefaultApi();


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
    credentials: true
}));
app.options('*', cors());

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

    try{
        await sendMail();

         const existingEmail = await VerificationModel.findOne({email: email});
         if (!existingEmail){
             await VerificationModel.create({email: email, code: code});
         }else {
             await VerificationModel.updateOne({email: email}, {code: code});
         }
    }catch (error) {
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

    const code = crypto.randomInt(100000,999999).toString();
    console.log("Verification code:", code);
    try{
        await sendVerificationCode(email, code);
        res.status(200).send("Verification code sent");
    } catch (error) {
        console.log("Failed to send verification code",error);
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
        const verification = await VerificationModel.findOne({ email: email, code: code });
        if (!verification) {
            res.status(400).send("Invalid verification code");
            return;
        }

        // Delete the verification code once it is verified
        await verification.deleteOne();

        // Check if the user already exists
        const existingUser = await UserModel.findOne({ email: email });
        if (existingUser) {
            res.status(400).send("Email already registered");
            return;
        }

        // Generate a salt and hash the password
        const salt = await genSalt(10);
        const hashedPassword = await hash(password, salt);

        // Create a new user
        await UserModel.create({ email: email, password: hashedPassword });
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
        const verification = await VerificationModel.findOne({ email: email, code: code });
        if (!verification) {
            res.status(400).send("Invalid verification code");
            return;
        }

        // Delete the verification code once it is verified
        await verification.deleteOne();

        // Check if the user already exists
        const existingUser = await UserModel.findOne({ email: email });
        if (existingUser) {
            // Generate a salt and hash the password
            const salt = await genSalt(10);
            const hashedPassword = await hash(password, salt);

            // Create a new user
            await UserModel.updateOne({ email: email, password: hashedPassword });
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
    console.log("Email:", email);

    try {
        // Use await with findOne and remove the callback
        const user = await UserModel.findOne({ email: email });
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
        req.session.email = email;
        res.setHeader(
            "Set-Cookie",
            serialize("email", email, {
                path: "/",
                maxAge: 60 * 60 * 24 * 7,
                httpOnly: false,
                secure: true,
                sameSite: "strict",
            })
        );
        res.status(200).send("Signin successful");
    } catch (error) {
        console.log("Internal error:", error);
        res.status(500).send("Internal error");
    }
});

// STOCK API

// GET /api/stock/quote?symbol=XXX
app.get('/api/stock/quote', (req, res) => {
    const { symbol } = req.query;

    if (!symbol) {
        return res.status(400).json({ error: 'Symbol parameter is required' });
    }

    finnHubClient.quote(symbol, (error, data, response) => {
        if (error) {
            return res.status(500).json({ error: 'Failed to retrieve data' });
        }
        res.status(200).json(data);
    });
});

// GET /api/stock/companyProfile2?symbol=XXX
app.get('/api/stock/companyProfile2', (req, res) => {
    const { symbol } = req.query;

    if (!symbol) {
        return res.status(400).json({ error: 'Symbol parameter is required' });
    }

    finnHubClient.companyProfile2({ symbol }, (error, data, response) => {
        if (error) {
            return res.status(500).json({ error: 'Failed to retrieve data' });
        }
        res.status(200).json(data);
    });
});

// GET /api/stock/companyNews?symbol=XXX&from=YYYY-MM-DD&to=YYYY-MM-DD
app.get('/api/stock/companyNews', (req, res) => {
   const { symbol, from, to } = req.query;
   if (!symbol) {
       return res.status(400).json({ error: 'Symbol parameter is required' });
   }
    if (!from || !to) {
         return res.status(400).json({ error: 'From and to parameters are required' });
    }

    finnHubClient.companyNews(symbol, from, to, (error, data, response) => {
        if (error) {
            return res.status(500).json({ error: 'Failed to retrieve data' });
        }
        res.status(200).json(data);
    });
});

// GET /api/stock/earnings?symbol=XXX  Get company historical quarterly earnings surprise going back to 2000.
app.get('/api/stock/earnings', (req, res) => {
    const { symbol } = req.query;
    if (!symbol) {
        return res.status(400).json({ error: 'Symbol parameter is required' });
    }

    finnHubClient.companyEarnings(symbol, { limit: 5 }, (error, data, response) => {
        if (error) {
            return res.status(500).json({ error: 'Failed to retrieve data' });
        }
        res.status(200).json(data);
    });
});

// GET /api/stock/news?category=XXX
app.get('/api/stock/news', (req, res) => {
    finnHubClient.marketNews("general",{}, (error, data, response) => {
        if (error) {
            return res.status(500).json({ error: 'Failed to retrieve data' });
        }
        res.status(200).json(data);
    });
});

// GET /api/stock/recommendation?symbol=XXX
app.get('/api/stock/recommendation', (req, res) => {
    const { symbol } = req.query;
    if (!symbol) {
        return res.status(400).json({ error: 'Symbol parameter is required' });
    }

    finnHubClient.recommendationTrends(symbol, (error, data, response) => {
        if (error) {
            return res.status(500).json({ error: 'Failed to retrieve data' });
        }
        res.status(200).json(data);
    });
});


app.post('/api/getStocks', async (req, res) => {
    try {
        const stocks = await Stock.find();
        return res.status(200).json({ data: stocks });
    } catch (error) {
        console.error('Error fetching stocks:', error);
        res.status(500).send('Error fetching stocks');
    }
});

// async function getHistoricalData(symbol) {
//     const result = await yahooFinance.historical(symbol, { period1: '2024-11-01', period2: '2024-11-07' });
//     console.log(result);
// }
//
// getHistoricalData('AAPL');  // Fetches historical data for Apple (AAPL)



// const companySymbols = [
//     'GOOGL', 'AMZN', 'MSFT', 'TSLA', 'FB', 'NVDA', 'V', 'JPM', 'JNJ',
//     'WMT', 'PG', 'DIS', 'MA', 'HD', 'VZ', 'UNH', 'PYPL', 'NFLX', 'ADBE'
// ];
//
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
//
//                     console.log(`拿到了: ${data.name}`);
//                     const company = new Stock({
//                         stockCode: data.ticker,
//                         stockCompanyName: data.name,
//                         stockCompanyLogo: data.logo
//                     });
//
//                     try {
//                         await company.save();
//                         console.log(`保存了: ${data.name}`);
//                     } catch (dbError) {
//                         console.error(‘没保存: ${data.name}`, dbError);
//                     }
//
//                     resolve();
//                 });
//             });
//         } catch (error) {
//             console.error(`${symbol}错误`, error);
//         }
//     }
//
//     console.log('所有保存');
//     mongoose.connection.close();
// }
//
// fetchAndSaveCompanies();

app.get('/api/stocks/:symbol/monthly', async (req, res) => {
    const { symbol } = req.params;

    try {
        const now = new Date();
        const oneMonthAgo = new Date();
        oneMonthAgo.setMonth(now.getMonth() - 1);

        // Fetch one month of daily stock data
        const options = {
            period1: oneMonthAgo.toISOString().split('T')[0],
            period2: now.toISOString().split('T')[0],
            interval: '1d',  // Daily data points
        };

        const result = await yahooFinance.chart(symbol, options);

        // Return only the data needed for the frontend
        const formattedData = result.quotes.map(quote => ({
            date: quote.date,
            open: quote.open,
            high: quote.high,
            low: quote.low,
            close: quote.close,
            volume: quote.volume,
        }));
        res.json({ quotes: formattedData });
    } catch (error) {
        console.error('Error fetching stock data:', error);
        res.status(500).json({ error: 'Failed to fetch stock data' });
    }
});

app.get('/api/stocks/:symbol/yearly', async (req, res) => {
    const { symbol } = req.params;

    try {
        const now = new Date();
        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(now.getFullYear() - 1);

        const options = {
            period1: oneYearAgo.toISOString().split('T')[0],
            period2: now.toISOString().split('T')[0],
            interval: '1d',
        };

        const result = await yahooFinance.chart(symbol, options);

        const formattedData = result.quotes.map(quote => ({
            date: quote.date,
            open: quote.open,
            high: quote.high,
            low: quote.low,
            close: quote.close,
            volume: quote.volume,
        }));

        res.json({ quotes: formattedData });
    } catch (error) {
        console.error('Error fetching stock data:', error);
        res.status(500).json({ error: 'Failed to fetch stock data' });
    }
});


app.get('/api/stocks/:symbol/daily', async (req, res) => {
    const { symbol } = req.params;
    const { date } = req.query;

    if (!date) {
        return res.status(400).json({ error: 'Date query parameter is required (format: YYYY-MM-DD).' });
    }

    try {
        // Fetch stock data for the specific day
        const options = {
            period1: date,
            period2: date,
            interval: '1d',
        };

        const result = await yahooFinance.chart(symbol, options);

        if (!result || !result.quotes || result.quotes.length === 0) {
            return res.status(404).json({ error: 'No data available for the specified date.' });
        }

        const quote = result.quotes[0];
        const formattedData = {
            date: quote.date,
            open: quote.open,
            high: quote.high,
            low: quote.low,
            close: quote.close,
            volume: quote.volume,
        };

        res.json(formattedData);
    } catch (error) {
        console.error('Error fetching stock data:', error);
        res.status(500).json({ error: 'Failed to fetch stock data' });
    }
});



// websocket stock trend
// Create a map to track client subscriptions
const subscriptions = new Map();

app.ws('/stocks', (ws, req) => {
    // Open a WebSocket connection to Finnhub for this client
    const finnhubSocket = new WebSocket('wss://ws.finnhub.io?token=' + process.env.FINNHUB_API_KEY);

    ws.on('message', (msg) => {
        const { type, symbol } = JSON.parse(msg);

        if (type === 'subscribe') {
            // Subscribe the client to the symbol
            subscriptions.set(ws, symbol);
            finnhubSocket.send(JSON.stringify({ type: 'subscribe', symbol }));
        } else if (type === 'unsubscribe') {
            // Unsubscribe the client from the symbol
            subscriptions.delete(ws);
            finnhubSocket.send(JSON.stringify({ type: 'unsubscribe', symbol }));
        }
    });

    // Forward messages from Finnhub to the client
    finnhubSocket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        const symbol = data.data?.[0]?.s; // Get the symbol from the response
        if (subscriptions.get(ws) === symbol) {
            ws.send(JSON.stringify(data));
        }
    };

    ws.on('close', () => {
        const symbol = subscriptions.get(ws);
        subscriptions.delete(ws);
        if (symbol) {
            finnhubSocket.send(JSON.stringify({ type: 'unsubscribe', symbol }));
        }
        finnhubSocket.close();
    });

    finnhubSocket.onerror = (error) => {
        console.error('Error connecting to Finnhub:', error);
        ws.send(JSON.stringify({ error: 'Error connecting to Finnhub' }));
    };
});
// const connectToFinnhub = () => {
//     finnhubSocket.on('open', () => {
//       console.log('Connected to Finnhub WebSocket');
//     });
  
//     finnhubSocket.on('message', (data) => {
//       const trades = JSON.parse(data);
//       if (trades.type === 'trade') {
//         console.log('Received trade updates:', trades);
//         // Broadcast updates to all clients
//         app.wsClients.forEach((client) => {
//           if (client.readyState === WebSocket.OPEN) {
//             client.send(JSON.stringify(trades.data));
//           }
//         });
//       }
//     });
  
//     finnhubSocket.on('close', () => {
//       console.log('Finnhub WebSocket closed, reconnecting...');
//       setTimeout(connectToFinnhub, 1000);
//     });
  
//     finnhubSocket.on('error', (err) => {
//       console.error('Finnhub WebSocket error:', err);
//     });
//   };

//   connectToFinnhub();

// app.wsClients = [];

// // Define a WebSocket route
// app.ws('/stocks', (ws, req) => {
//   console.log('Client connected');
//   app.wsClients.push(ws);

//   ws.on('message', (msg) => {
//     const { action, symbol } = JSON.parse(msg);
//     if (action === 'subscribe' && finnhubSocket) {
//       finnhubSocket.send(JSON.stringify({ type: 'subscribe', symbol }));
//     } else if (action === 'unsubscribe' && finnhubSocket) {
//       finnhubSocket.send(JSON.stringify({ type: 'unsubscribe', symbol }));
//     }
//   });

//   ws.on('close', () => {
//     console.log('Client disconnected');
//     app.wsClients = app.wsClients.filter((client) => client !== ws);
//   });
// });


const privateKey = readFileSync( 'server.key' );
const certificate = readFileSync( 'server.crt' );
const config = {
    key: privateKey,
    cert: certificate
};

createServer(config, app).listen(PORT, function (err) {
    if (err) console.log(err);
    else console.log("HTTPS server on https://localhost:%s", PORT);
});

// export const server = createServer(app).listen(PORT, function (err) {
//     if (err) console.log(err);
//     else console.log("HTTP server on http://localhost:%s", PORT);
// });