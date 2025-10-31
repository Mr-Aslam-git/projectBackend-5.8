// auth/authMiddleware.js
const { verifyToken } = require('./token');

function authenticateToken(req, res, next) {
  try {
    const token = req.cookies?.[process.env.COOKIE_NAME || 'authToken'];
    if (!token) return res.status(401).json({ message: 'Unauthorized: no token' });

    const decoded = verifyToken(token); // throws if invalid/expired
    req.user = decoded; // attach decoded payload
    return next();
  } catch (err) {
    return res.status(403).json({ message: 'Forbidden: invalid token' });
  }
}

module.exports = { authenticateToken };
