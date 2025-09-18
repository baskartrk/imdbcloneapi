// Global Error Handler Middleware

const { sendError } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  console.error('Global Error Handler:', err);

  if (err.name === 'SequelizeValidationError') {
    const validationErrors = {};
    err.errors.forEach(error => {
      validationErrors[error.path] = error.message;
    });
    
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      validationErrors
    });
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    const field = err.errors[0]?.path || 'field';
    return res.status(409).json({
      success: false,
      error: `${field} already exists`
    });
  }

  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      success: false,
      error: 'Invalid reference to related resource'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      error: 'Token expired'
    });
  }

  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      error: 'Invalid token'
    });
  }

  

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: 'Invalid JSON format'
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'Something went wrong';

  return sendError(res, message, statusCode);
};

const notFoundHandler = (req, res, next) => {
  return res.status(404).json({
    success: false,
    error: 'Route not found',
    message: `Cannot ${req.method} ${req.originalUrl}`
  });
};

const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  errorHandler,
  notFoundHandler,
  asyncHandler
};
