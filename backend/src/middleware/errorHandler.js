function errorHandler(error, req, res, next) {
  console.error(error);
  res.status(error.status || 500).json({
    message: error.message || "Ocurrió un error interno."
  });
}

module.exports = errorHandler;
