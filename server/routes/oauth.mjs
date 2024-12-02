import express  from "express";
import dotenv from "dotenv";
dotenv.config();
import UserModel from '../Model/User.mjs';
import {OAuth2Client} from "google-auth-library";

async function getUserData(access_token){
    const response = await fetch(`http://www.googleapis.com/oauth2/v3/userinfo?access_token=${access_token}`);
    const data = await response.json();
    console.log('data',data);
}

/* GET home page. */
// router.get('/', async function(req, res, next) {
//     const code = req.query.code;
//     try{
//      const redirectUrl = 'http://localhost:3000';
//      const oAuth2Client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID,
//             process.env.GOOGLE_CLIENT_SECRET, redirectUrl);
//      const res = await oAuth2Client.getToken(code);
//      await oAuth2Client.setCredentials(res.tokens);
//      console.log('Tokens acquired');
//      const user = oAuth2Client.credentials;
//      console.log('user', user);
//      await getUserData(user.access_token);
//     }catch (err){
//         console.log('Error with signing in with Google',err);
//     }
// });

import passport from 'passport';
import { Strategy as GitHubStrategy } from 'passport-github';

passport.use(
    new GitHubStrategy(
        {
            clientID: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
            callbackURL: process.env.GITHUB_CALLBACK_URL,
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                let user = await UserModel.findOne({ githubId: profile.id });
                if (!user) {
                    user = await UserModel.create({
                        githubId: profile.id,
                        userName: profile.username || 'GitHub User',
                        avatar: profile.photos?.[0]?.value || '',
                        email: profile.emails?.[0]?.value || `user_${profile.id}@github.com`,
                        password: null,
                    });

                }
                return done(null, user);
            } catch (error) {
                return done(error);
            }
        }
    )
);


passport.serializeUser((user, done) => {
    done(null, user.id);
});


passport.deserializeUser(async (id, done) => {
    try {
        const user = await UserModel.findById(id);
        done(null, user);
    } catch (error) {
        done(error);
    }
});

const router = express.Router();

router.get('/github', passport.authenticate('github'));


// router.get(
//     '/github/callback',
//     passport.authenticate('github', {
//         failureRedirect: '/login',
//         successRedirect: 'https://stockformfrontend.ryangptweb.com',
//     }),
//     (req, res) => {
//         res.redirect('https://stockformfrontend.ryangptweb.com');
//     }
// );

router.get(
    '/github/callback',
    passport.authenticate('github', { failureRedirect: '/login' }),
    (req, res) => {
        if (req.user) {
            req.session.username = req.user.email;

            res.status(200).json({
                isAuthenticated: true,
                user: {
                    id: req.user._id,
                    githubId: req.user.githubId,
                    userName: req.user.userName,
                    avatar: req.user.avatar,
                    email: req.user.email,
                },
            });
        } else {
            res.status(401).json({ isAuthenticated: false, message: 'Authentication failed' });
        }
    }
);

export default router;
