const errorHandler = (err, req, res, next) => {
  console.error("[Backend Error]", err.message);

  if (err.name === "MulterError") {
    const message = err.code === "LIMIT_FILE_SIZE" ? "File too large (max 5 MB)" : err.message;
    return res.status(400).json({ message, success: false });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message, success: false });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid ID format", success: false });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: "Duplicate email already exists", success: false });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || "something went wrong",
    success: false,
  });
};

export default errorHandler;
