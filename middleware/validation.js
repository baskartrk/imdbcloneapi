const { sendValidationError } = require('../utils/response');
const { validateRequired, isValidEmail, validatePassword, isValidYear, isValidRating } = require('../utils/validation');

const validateMovie = (req, res, next) => {
  const { title, year, director, genre, rating, plot, producerId } = req.body;

  const requiredFields = ['title', 'year', 'director', 'genre', 'rating'];
  const validation = validateRequired(req.body, requiredFields);
  if (!validation.isValid) {
    return sendValidationError(res, 'Missing required fields', validation.errors);
  }

  // Year validation
  if (!isValidYear(parseInt(year))) {
    return sendValidationError(res, 'Invalid year', { 
      year: 'Year must be between 1800 and current year + 10' 
    });
  }

  // Rating validation
  if (!isValidRating(parseFloat(rating))) {
    return sendValidationError(res, 'Invalid rating', { 
      rating: 'Rating must be between 0 and 10' 
    });
  }

  next();
};

/**
 * Validate actor data
 */
const validateActor = (req, res, next) => {
  const requiredFields = ['firstName', 'lastName'];
  const validation = validateRequired(req.body, requiredFields);
  if (!validation.isValid) {
    return sendValidationError(res, 'Missing required fields', validation.errors);
  }

  next();
};

/**
 * Validate producer data
 */
const validateProducer = (req, res, next) => {
  const requiredFields = ['firstName', 'lastName'];
  const validation = validateRequired(req.body, requiredFields);
  if (!validation.isValid) {
    return sendValidationError(res, 'Missing required fields', validation.errors);
  }

  next();
};

/**
 * Validate user registration data
 */
const validateUserRegistration = (req, res, next) => {
  const { email, password, name } = req.body;

  // Required fields validation
  const requiredFields = ['email', 'password', 'name'];
  const validation = validateRequired(req.body, requiredFields);
  if (!validation.isValid) {
    return sendValidationError(res, 'Missing required fields', validation.errors);
  }

  // Email validation
  if (!isValidEmail(email)) {
    return sendValidationError(res, 'Invalid email format', { 
      email: 'Please provide a valid email address' 
    });
  }

  // Password validation
  const passwordValidation = validatePassword(password);
  if (!passwordValidation.isValid) {
    return sendValidationError(res, 'Password validation failed', { 
      password: passwordValidation.errors 
    });
  }

  // Name validation
  if (name.length < 1 || name.length > 100) {
    return sendValidationError(res, 'Invalid name', { 
      name: 'Name must be between 1 and 100 characters' 
    });
  }

  next();
};

/**
 * Validate user login data
 */
const validateUserLogin = (req, res, next) => {
  const { email, password } = req.body;

  // Required fields validation
  const requiredFields = ['email', 'password'];
  const validation = validateRequired(req.body, requiredFields);
  if (!validation.isValid) {
    return sendValidationError(res, 'Missing required fields', validation.errors);
  }

  next();
};

module.exports = {
  validateMovie,
  validateActor,
  validateProducer,
  validateUserRegistration,
  validateUserLogin,
};