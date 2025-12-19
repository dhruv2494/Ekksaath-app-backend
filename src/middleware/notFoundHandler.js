/**
 * 404 Not Found Handler Middleware
 * Handles requests to non-existent routes
 */
const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    error: 'Resource not found',
    message: `Cannot ${req.method} ${req.path}`,
    timestamp: new Date().toISOString()
  });
};

module.exports = notFoundHandler;
