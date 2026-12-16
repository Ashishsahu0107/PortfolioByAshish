export function errorHandler(err, req, res, next) {
  console.error("API Server Error:", err);

  const statusCode =
    err.statusCode ||
    err.status ||
    (err.name === "MulterError" || err.name === "ValidationError" ? 400 : 500);
  const isProd = process.env.NODE_ENV === "production";
  const message =
    isProd && statusCode >= 500
      ? "Internal Server Error"
      : err.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    message,
    ...(!isProd ? { stack: err.stack } : {}),
  });
}
