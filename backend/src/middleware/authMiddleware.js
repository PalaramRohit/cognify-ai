/**
 * JWT Authentication Middleware
 */

const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET;

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, error: 'Unauthorized: No token provided' });
    }

    const token = authHeader.split(' ')[1];
    
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded; // Should contain { id, email }
      next();
    } catch (err) {
      return res.status(401).json({ success: false, error: 'Unauthorized: Invalid or expired token' });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = authMiddleware;
