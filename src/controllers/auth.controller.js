const { ROLES } = require("../constants/roles");
const userStore = require("../data/user.store");
const { comparePassword } = require("../services/password.service");
const { signToken } = require("../services/token.service");

function buildAuthResponse(user) {
  return {
    token: signToken(user),
    user: user.toJSON()
  };
}

async function register(req, res, next) {
  const data = normalizeRegisterData(req.body);

  if (!isValidRegisterData(data)) {
    return res.status(422).json({
      message: "Vui lòng nhập đầy đủ họ tên, email và mật khẩu tối thiểu 6 ký tự."
    });
  }

  try {
    const user = await userStore.create({
      ...data,
      role: ROLES.USER,
      active: true
    });

    return res.status(201).json(buildAuthResponse(user));
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email đã tồn tại."
      });
    }

    return next(error);
  }
}

async function login(req, res, next) {
  const email = String(req.body.email || "");
  const password = String(req.body.password || "");

  if (!email.trim() || !password) {
    return res.status(422).json({
      message: "Vui lòng nhập email và mật khẩu."
    });
  }

  try {
    const user = await userStore.findByEmailWithPassword(email);
    const passwordMatches = user?.passwordHash
      ? await comparePassword(password, user.passwordHash)
      : false;

    if (!user || !passwordMatches) {
      return res.status(401).json({
        message: "Email hoặc mật khẩu không đúng."
      });
    }

    if (!user.active) {
      return res.status(403).json({
        message: "Tài khoản đã bị khóa."
      });
    }

    return res.json(buildAuthResponse(user));
  } catch (error) {
    return next(error);
  }
}

function me(req, res) {
  return res.json({
    user: req.currentUser
  });
}

function normalizeRegisterData(body) {
  return {
    name: String(body.name || "").trim(),
    email: String(body.email || "").trim().toLowerCase(),
    password: String(body.password || "")
  };
}

function isValidRegisterData(data) {
  return Boolean(data.name && data.email && data.password.length >= 6);
}

module.exports = {
  register,
  login,
  me
};
