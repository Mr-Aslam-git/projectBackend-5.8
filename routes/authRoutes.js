// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const { generateToken } = require('../auth/token');
const { findUserByUsername, verifyPassword, createUser } = require('../users');
const { authenticateToken } = require('../auth/authMiddleware');

const COOKIE_NAME = process.env.COOKIE_NAME || 'authToken';
const COOKIE_MAX_AGE = 1000 * 60 * 60; // 1 hour (ms)

router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'username & password required' });

  const existing = await findUserByUsername(username);
  if (existing) return res.status(409).json({ message: 'User exists' });

  const newUser = await createUser({ username, password });
  return res.status(201).json({ message: 'User registered', user: newUser });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'username & password required' });

  const user = await findUserByUsername(username);
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await verifyPassword(user, password);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  const payload = { userId: user.id, username: user.username };
  const token = generateToken(payload);

  // Set cookie
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // set true in production (HTTPS)
    sameSite: 'lax', // reasonable default
    maxAge: COOKIE_MAX_AGE
  });

  return res.json({ message: 'Login successful' });
});

router.get('/profile', authenticateToken, (req, res) => {
  // req.user comes from token payload
  res.json({ message: `Welcome ${req.user.username}`, user: req.user });
});

router.post('/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  });
  res.json({ message: 'Logged out' });
});

module.exports = router;
