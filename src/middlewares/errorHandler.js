const { logger } = require('../config/database');

module.exports = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const error = {
    status: 'error',
    error: err.message || 'Internal Server Error'
  };

  if (process.env.NODE_ENV === 'development') {
    error.stack = err.stack;
  }

  if (statusCode === 500) {
    logger.error(`[${req.method}] ${req.originalUrl}`, {
      status: statusCode,
      error: err.message,
      stack: err.stack
    });
  } else {
    logger.warn(`[${req.method}] ${req.originalUrl}`, {
      status: statusCode,
      error: err.message
    });
  }

  res.status(statusCode).json(error);
};
