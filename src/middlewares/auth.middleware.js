const userStore = require("../data/user.store");
const { verifyToken } = require("../services/token.service");

async function attachCurrentUser(req, res, next) {
  try {
    const token = getBearerToken(req);

    if (!token) {
      return next();
    }

    const payload = verifyToken(token);
    req.currentUser = await userStore.findById(payload.sub);

    return next();
  } catch (error) {
    return res.status(401).json({
      message: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn."
    });
  }
}

function requireAuth(req, res, next) {
  if (req.currentUser?.active) {
    return next();
  }

  return res.status(401).json({
    message: "Vui lòng đăng nhập để tiếp tục."
  });
}

function getBearerToken(req) {
  const authorization = req.headers.authorization || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return null;
  }

  return token;
}

module.exports = {
  attachCurrentUser,
  requireAuth
};
