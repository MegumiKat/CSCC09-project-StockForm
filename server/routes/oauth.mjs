import express from "express";
import dotenv from "dotenv";
dotenv.config();
import UserModel from '../Model/User.mjs';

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
                // Find existing user by GitHub ID
                let user = await UserModel.findOne({ githubId: profile.id });

                // If user doesn't exist, create a new one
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

// Serialize user into the session
passport.serializeUser((user, done) => {
    done(null, user.id);
});

// Deserialize user from the session
passport.deserializeUser(async (id, done) => {
    try {
        const user = await UserModel.findById(id);
        done(null, user);
    } catch (error) {
        done(error);
    }
});

const router = express.Router();

// Route to initiate GitHub login
router.get('/github', passport.authenticate('github'));

// GitHub callback route
router.get(
    '/github/callback',
    passport.authenticate('github', { failureRedirect: '/login' }),
    async(req, res) => {
        if (req.user) {
            // Store the user's email in the session
            req.session.username = req.user.email;
            await UserModel.updateOne({email: req.user.email}, {status: "online"});

            // Redirect to the frontend after successful login
            res.redirect('https://stockformfront.ryangptweb.com');
        } else {
            // Handle failure case
            res.redirect('/login');
        }
    }
);

// Endpoint to check authentication status
router.get('/auth/status', (req, res) => {
    if (req.isAuthenticated()) {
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
        res.status(401).json({ isAuthenticated: false, message: 'User not authenticated' });
    }
});

export default router;
