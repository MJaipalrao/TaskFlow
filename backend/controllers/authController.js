const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOKEN_LIFETIME = process.env.JWT_EXPIRES_IN || "1h";

const createToken = (userId) =>
  jwt.sign({}, process.env.JWT_SECRET, {
    subject: String(userId),
    expiresIn: TOKEN_LIFETIME,
  });

const toPublicUser = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
});

const validateCredentials = ({ name, email, password }, includeName) => {
  if (includeName) {
    if (typeof name !== "string" || name.trim().length === 0 || name.trim().length > 100) {
      return "name must be a non-empty string of at most 100 characters";
    }
  }

  if (typeof email !== "string") return "email must be a valid email address";
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail.length > 254 || !EMAIL_PATTERN.test(normalizedEmail)) {
    return "email must be a valid email address";
  }

  if (
    typeof password !== "string" ||
    Buffer.byteLength(password, "utf8") < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return "password must be between 8 and 72 bytes";
  }

  return null;
};

const register = async (req, res, next) => {
  try {
    const body = req.body || {};
    const validationError = validateCredentials(body, true);
    if (validationError) return res.status(400).json({ error: validationError });

    const user = await User.create({
      name: body.name.trim(),
      email: body.email.trim().toLowerCase(),
      password: body.password,
    });

    return res.status(201).json({
      token: createToken(user._id),
      user: toPublicUser(user),
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      return res.status(409).json({ error: "Email is already registered" });
    }
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const body = req.body || {};
    const validationError = validateCredentials(body, false);
    if (validationError) return res.status(400).json({ error: validationError });

    const email = body.email.trim().toLowerCase();
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(body.password, user.password))) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    return res.json({
      token: createToken(user._id),
      user: toPublicUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.auth.userId).select("name email");
    if (!user) return res.status(401).json({ error: "Authentication required" });
    return res.json({ user: toPublicUser(user) });
  } catch (error) {
    return next(error);
  }
};

module.exports = { register, login, getCurrentUser };
