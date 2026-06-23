/**
 * Helper to send a standardized success response.
 * @param {Response} res Express response object
 * @param {string} message Description message
 * @param {object|array} data Response payload
 * @param {number} statusCode HTTP Status code (default 200)
 */
export const sendSuccess = (res, message, data = null, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Helper to send a standardized error response.
 * @param {Response} res Express response object
 * @param {string} message Error description message
 * @param {number} statusCode HTTP Status code (default 500)
 * @param {object} errors Detailed validation or source errors
 */
export const sendError = (res, message, statusCode = 500, errors = null) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};
