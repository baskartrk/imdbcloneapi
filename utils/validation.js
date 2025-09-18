const validateRequired = (data, requiredFields) => {
  const errors = {};
  requiredFields.forEach(field => {
    if (!data[field] || (typeof data[field] === 'string' && data[field].trim() === '')) {
      errors[field] = `${field} is required`;
    }
  });
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} - Is valid email
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} - Validation result { isValid: boolean, errors: Array }
 */
const validatePassword = (password) => {
  const errors = [];
  
  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validate year
 * @param {number} year - Year to validate
 * @returns {boolean} - Is valid year
 */
const isValidYear = (year) => {
  const currentYear = new Date().getFullYear();
  return year >= 1800 && year <= currentYear + 10;
};

/**
 * Validate rating (integer from 1 to 10)
 * @param {number} rating - Rating to validate
 * @returns {boolean} - Is valid rating
 */
const isValidRating = (rating) => {
  return Number.isInteger(rating) && rating >= 1 && rating <= 10;
};

/**
 * Sanitize string input
 * @param {string} str - String to sanitize
 * @returns {string} - Sanitized string
 */
const sanitizeString = (str) => {
  if (typeof str !== 'string') return str;
  return str.trim();
};

/**
 * Validate search parameters
 * @param {string} search - Search term
 * @returns {string} - Sanitized search term
 */
const validateSearch = (search) => {
  if (!search || typeof search !== 'string') return '';
  return sanitizeString(search).substring(0, 100); // Limit search term length
};

module.exports = {
  validateRequired,
  isValidEmail,
  validatePassword,
  isValidYear,
  isValidRating,
  sanitizeString,
  validateSearch
};
