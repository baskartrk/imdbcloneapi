const sendSuccess = (res, data = null, message = 'Success', statusCode = 200, meta = {}) => {
  const response = {
    success: true,
    message,
    ...meta
  };

  if (data !== null) {
    if (Array.isArray(data)) {
      response.data = data;
      response.count = data.length;
    } else {
      response.data = data;
    }
  }

  return res.status(statusCode).json(response);
};

const sendError = (res, message = 'Internal server error', statusCode = 500, details = null) => {
  const response = {
    success: false,
    error: message
  };

  if (details) {
    response.details = details;
  }

  return res.status(statusCode).json(response);
};

const sendValidationError = (res, message = 'Validation failed', errors = {}) => {
  return res.status(400).json({
    success: false,
    error: message,
    validationErrors: errors
  });
};

const sendNotFound = (res, resource = 'Resource') => {
  return res.status(404).json({
    success: false,
    error: `${resource} not found`
  });
};

const sendUnauthorized = (res, message = 'Access denied') => {
  return res.status(401).json({
    success: false,
    error: message
  });
};

const sendForbidden = (res, message = 'Forbidden') => {
  return res.status(403).json({
    success: false,
    error: message
  });
};

const sendConflict = (res, message = 'Resource already exists') => {
  return res.status(409).json({
    success: false,
    error: message
  });
};

module.exports = {
  sendSuccess,
  sendError,
  sendValidationError,
  sendNotFound,
  sendUnauthorized,
  sendConflict
};
