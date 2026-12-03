const express = require('express');
const session = require('express-session');
const fs = require('fs');
const puppeteer = require('puppeteer');

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: '...',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'none',
        secure: true
    }
}));

const users = {
    alice: { username: 'alice', password: 'pass' },
    bob:   { username: 'bob',   password: '...' }
};

function isAuthenticated(req) {
    return req.session && req.session.username && users[req.session.username];
}

app.get('/', (req, res) => {
    if (!isAuthenticated(req)) return res.redirect('/login');
    /* renders dashboard.html — shows masterkey only for bob */
});

app.get('/login',  (req, res) => { /* renders login.html */ });
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    if (users[username] && users[username].password === password) {
        req.session.username = username;
        return res.redirect('/');
    }
    res.status(401).send('Invalid credentials');
});

app.post('/change-password', (req, res) => {
    if (!isAuthenticated(req)) return res.status(401).send('Unauthorized');
    users[req.session.username].password = req.body.new_password;
    res.send('Password updated');
});

app.get('/report', async (req, res) => {
    const url = req.query.url;
    if (!url || !/^https?:\/\/.+/.test(url)) {
        return res.status(400).send('Invalid URL');
    }
    res.send('Bob will review your link shortly...');
    /* Puppeteer: Bob logs in, then navigates to the submitted URL */
});

app.listen(80);
