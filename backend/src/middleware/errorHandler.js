// Global error handler that returns safe messages without leaking stack traces
const errorHandler = (err, req, res, next) => {
  console.error(err.message);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: statusCode === 500 ? 'Something went wrong. Please try again.' : err.message,
  });
};

module.exports = errorHandler;
