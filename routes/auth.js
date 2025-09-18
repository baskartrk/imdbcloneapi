const express = require('express');
const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { generateToken, authenticateToken } = require('../middleware/auth');
const tokenService = require('../services/tokenService');
const { sendSuccess, sendUnauthorized, sendConflict } = require('../utils/response');
const { validateUserRegistration, validateUserLogin } = require('../middleware/validation');
const { asyncHandler } = require('../middleware/errorHandler');
const router = express.Router();

router.post('/register', validateUserRegistration, asyncHandler(async (req, res) => {
  const { email, password, name } = req.body;

  const existingUser = await User.findOne({
    where: { email: email }
  });

  if (existingUser) {
    return sendConflict(res, 'User with this email already exists');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    email,
    password: hashedPassword,
    name
  });

  const token = generateToken({ userId: user.id, email: user.email });

  const userAgent = req.get('User-Agent');
  await tokenService.storeToken(user.id, token, userAgent);

  const userResponse = user.toJSON();
  delete userResponse.password;

  return sendSuccess(res, {
    user: userResponse,
    token
  }, 'User registered successfully', 201);
}));

router.post('/login', validateUserLogin, asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({
    where: { email: email }
  });

  if (!user) {
    return sendUnauthorized(res, 'Invalid credentials');
  }

  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) {
    return sendUnauthorized(res, 'Invalid credentials');
  }

  const token = generateToken({ userId: user.id, email: user.email });

  const userAgent = req.get('User-Agent');
  await tokenService.storeToken(user.id, token, userAgent);

  const userResponse = user.toJSON();
  delete userResponse.password;

  return sendSuccess(res, {
    user: userResponse,
    token
  }, 'Login successful');
}));

router.post('/logout', authenticateToken, asyncHandler(async (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    await tokenService.invalidateToken(token);
  }
  return sendSuccess(res, null, 'Logged out successfully');
}));


router.get('/validate', authenticateToken, asyncHandler(async (req, res) => {
  return sendSuccess(res, { valid: true }, 'Token is valid');
}));

module.exports = router;