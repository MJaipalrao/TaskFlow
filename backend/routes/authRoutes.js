const express = require("express");
const { rateLimit } = require('express-rate-limit');
const {
  register,
  login,
  getCurrentUser,
} = require("../controllers/authController");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();
const rateLimitWindowMs = 15 * 60 * 1000;
const rateLimitHandler = (req, res, next, options) => {
  const resetTime = req.rateLimit?.resetTime;
  const retryAfterSeconds = resetTime instanceof Date
    ? Math.max(1, Math.ceil((resetTime.getTime() - Date.now()) / 1000))
    : Math.ceil(rateLimitWindowMs / 1000);

  return res.status(options.statusCode).json({
    error: options.message.error,
    retryAfterSeconds,
  });
};

const credentialsLimiter = rateLimit({
  windowMs: rateLimitWindowMs,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login or registration attempts." },
  handler: rateLimitHandler,
});
const sessionLimiter = rateLimit({
  windowMs: rateLimitWindowMs,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many session validation requests." },
  handler: rateLimitHandler,
});

router.post("/register", credentialsLimiter, register);
router.post("/login", credentialsLimiter, login);
router.get("/me", sessionLimiter, requireAuth, getCurrentUser);

module.exports = router;
