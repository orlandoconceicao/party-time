function errorHandler(error, request, response, next) {
  console.error(error);

  const statusCode = Number.isInteger(error.status) ? error.status : 500;
  const message = statusCode >= 500 ? 'Internal server error' : error.message;

  response.status(statusCode).json({ error: message });
}

module.exports = errorHandler;
