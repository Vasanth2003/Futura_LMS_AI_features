
module.exports = function authMiddleware(req, res, next) {
  const key = req.headers["x-api-key"];

  if (!process.env.API_KEY) {
    console.warn("⚠️  API_KEY is not set in .env — all requests are UNPROTECTED");
    return next();
  }

  if (!key) {
    return res.status(401).json({
      success: false,
      error: "Unauthorized",
      message: "Missing x-api-key header",
    });
  }

  if (key !== process.env.API_KEY) {
    return res.status(401).json({
      success: false,
      error: "Unauthorized",
      message: "Invalid API key",
    });
  }

  next();
};