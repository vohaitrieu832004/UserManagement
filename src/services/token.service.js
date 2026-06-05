const jwt = require("jsonwebtoken");

const TOKEN_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";

function getJwtSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return process.env.JWT_SECRET;
}

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role
    },
    getJwtSecret(),
    {
      expiresIn: TOKEN_EXPIRES_IN
    }
  );
}

function verifyToken(token) {
  return jwt.verify(token, getJwtSecret());
}

module.exports = {
  signToken,
  verifyToken
};
