const jwt = require('jsonwebtoken');
const { User } = require('../models');
const tokenService = require('../services/tokenService');

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Access token required'
      });
    }
    console.log(token);
    const validation = await tokenService.validateToken(token);
    
    if (!validation.valid) {
      return res.status(401).json({
        success: false,
        error: validation.reason
      });
    }
    
    const user = await User.findByPk(validation.userId, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid token - user not found'
      });
    }
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({
      success: false,
      error: 'Authentication failed'
    });
  }
};

const generateToken = (payload) => {
  return tokenService.generateToken(payload);
};

module.exports = {
  authenticateToken,
  generateToken
};
