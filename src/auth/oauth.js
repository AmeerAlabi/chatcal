const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const jwt = require('jsonwebtoken');
const { GoogleCalendarAPI } = require('../calendar/googleApi');
const { saveUser, getUser } = require('./userManager');

const GOOGLE_CREDENTIALS = {
    client_id: process.env.GOOGLE_CLIENT_ID,
    client_secret: process.env.GOOGLE_CLIENT_SECRET,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI
};

const calendarApi = new GoogleCalendarAPI(GOOGLE_CREDENTIALS);

function setupGoogleAuth() {
    passport.use(new GoogleStrategy({
        clientID: GOOGLE_CREDENTIALS.client_id,
        clientSecret: GOOGLE_CREDENTIALS.client_secret,
        callbackURL: GOOGLE_CREDENTIALS.redirect_uri
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            const user = {
                googleId: profile.id,
                email: profile.emails[0].value,
                tokens: {
                    access_token: accessToken,
                    refresh_token: refreshToken
                }
            };

            await saveUser(user);
            return done(null, user);
        } catch (error) {
            return done(error, null);
        }
    }));
}

function generateToken(user) {
    return jwt.sign(
        { id: user.googleId, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
    );
}

async function verifyToken(token) {
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await getUser(decoded.id);
        return user;
    } catch (error) {
        throw new Error('Invalid token');
    }
}

async function refreshGoogleToken(user) {
    try {
        calendarApi.setCredentials(user.tokens);
        const tokens = await calendarApi.auth.refreshToken(user.tokens.refresh_token);
        user.tokens = tokens;
        await saveUser(user);
        return tokens;
    } catch (error) {
        throw new Error('Failed to refresh Google token');
    }
}

module.exports = {
    setupGoogleAuth,
    generateToken,
    verifyToken,
    refreshGoogleToken,
    calendarApi
};