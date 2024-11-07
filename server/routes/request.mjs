import express  from "express";
const router = express.Router();
import dotenv from "dotenv";
dotenv.config();
import {OAuth2Client} from "google-auth-library";

/* GET users listing. */
router.post('/', async function(req, res, next) {
    res.header("Access-Control-Allow-Origin", "http://localhost:3000");
    res.header('Referrer-Policy', 'no-referrer-when-downgrade'); // http only
    const redirectUrl = 'http://localhost:3000';
    const oAuth2Client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET, redirectUrl);

    const authorizeUrl = oAuth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: 'https://www.googleapis.com/auth/userinfo.profile openid',
        prompt: 'consent'
    });
    res.json({url: authorizeUrl});
});

export default router;