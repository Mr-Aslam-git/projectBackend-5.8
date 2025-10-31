// server.js
require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');

const authRoutes = require('./routes/authRoutes');
const { createUser } = require('./users');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(bodyParser.json());
app.use(cookieParser());

app.use('/auth', authRoutes);

// optional home
app.get('/', (req, res) => res.send('JWT cookie auth server'));

// create a demo user on startup (only for local/testing)
(async () => {
  try {
    await createUser({ username: 'alice', password: 'password123' });
    console.log('Created demo user: alice / password123');
  } catch (e) {}
})();

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
