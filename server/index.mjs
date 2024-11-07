import express from 'express';
import {createServer} from 'http';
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

import UserModel from "./Model/User.mjs";
import VerificationModel from "./Model/Verification.mjs";


dotenv.config();


const app = express();
const PORT = process.env.PORT || 5001;

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.DEVELOPER_EMAIL,
        pass: process.env.DEVELOPER_EMAIL_PASSWORD,
    }
});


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

async function sendVerificationCode(email, code) {
    const mailOptions = {
        from: process.env.DEVELOPER_EMAIL,
        to: email,
        subject: 'Verification Code',
        text: `Your verification code is ${code}`
    };

    transporter.sendMail(mailOptions, function (error, info) {
        if (error) {
            console.log(error);
        } else {
            console.log('Email sent: ' + info.response);
        }
    });

    try{
         const existingEmail = await VerificationModel.findOne({email: email});
         if (!existingEmail){
             await VerificationModel.create({email: email, code: code});
         }
    }catch (error) {
        console.log("Failed to send verification code", error);
    }

}

app.post("/api/auth/get-code", async (req, res) => {
    const email = req.body.email;
    if (!validator.isEmail(email)) {
        res.status(400).send("Invalid email");
        return;
    }

    const code = crypto.randomInt(100000,999999).toString();
    try{
        await sendVerificationCode(email, code);
    } catch (error) {
        console.log("Failed to send verification code",error);
    }
});

const checkEmail = function (req, res, next) {
    if (!validator.isEmail(req.body.email)) {
        res.status(400).send("Invalid email");
        return;
    }
    next();
}

app.post("/api/auth/register", checkEmail ,function (req, res) {
    const email = req.body.email;
    const password = req.body.password;
    const code = req.body.verificationCode;

    if (!validator.isStrongPassword(password)){
        res.status(400).send("Password is too weak");
        return;
    }

    if (!validator.isNumeric(code) || code.length !== 6){
        res.status(400).send("Invalid verification code");
        return;
    }

    VerificationModel.findOne({email: email, code: code}, function (err, result) {
        if (err) {
            res.status(500).send("Internal error");
            return;
        }

        if (!result){
            res.status(400).send("Invalid verification code");
            return;
        }

        result.deleteOne();

        UserModel.findOne({email: email}, function (err, result) {
           if (err){
               res.status(500).send("Internal error");
           }

           if (result){
               res.status(400).send("Email already registered");
           }

           genSalt(10, function (err, salt) {
               if (err){
                   res.status(500).send("Internal error");
               }
               hash(password, salt, function (err, hash) {
                   if (err){
                       res.status(500).send("Internal error");
                   }

                   UserModel.create({email: email, password: hash}, function (err, result) {
                       if (err){
                           res.status(500).send("Internal error");
                       }
                       res.status(200).send("User created");
                   });
               });
           });

        });

    });
});

app.post("/api/auth/signin", checkEmail, function (req, res) {
   const email = req.body.email;
   const password = req.body.password;
   UserModel.findOne({email: email}, function (err, result) {
      if (err){
          res.status(500).send("Internal error");
      }
      if (!result){
          res.status(400).send("Email not registered");
      }

        compare(password, result.password, function (err, same) {
            if (err){
                res.status(500).send("Internal error");
            }
            if (!same){
                res.status(400).send("Incorrect password");
            }
            req.session.email = email;
            res.setHeader(
                "Set-Cookie",
                serialize("email", email, {
                    path: "/",
                    maxAge: 60 * 60 * 24 * 7,
                    httpOnly: false,
                    secure: true,
                    sameSite: "strict",})
            )
        });
   });
});

// const privateKey = readFileSync( 'server.key' );
// const certificate = readFileSync( 'server.crt' );
// const config = {
//     key: privateKey,
//     cert: certificate
// };
//
// createServer(config, app).listen(PORT, function (err) {
//     if (err) console.log(err);
//     else console.log("HTTPS server on https://localhost:%s", PORT);
// });

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});