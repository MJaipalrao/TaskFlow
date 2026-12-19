const jwt = require("jsonwebtoken");

const requireAuth = (req, res, next) => {
  const authorization = req.get("authorization") || "";
  const match = authorization.match(/^Bearer\s+(\S+)$/i);
  if (!match) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET);
    if (typeof payload.sub !== "string" || payload.sub.length === 0) {
      return res.status(401).json({ error: "Invalid or expired token" });
    }
    req.auth = { userId: payload.sub };
    return next();
  } catch (_error) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

module.exports = requireAuth;
