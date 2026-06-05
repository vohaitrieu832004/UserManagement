const { PERMISSIONS, ROLES, ROLE_LABELS, ROLE_PERMISSIONS } = require("../constants/roles");
const userStore = require("../data/user.store");
const { hasPermission } = require("../services/permission.service");

function getMeta(req) {
  return {
    currentUser: req.currentUser,
    roles: Object.values(ROLES),
    roleLabels: ROLE_LABELS,
    rolePermissions: ROLE_PERMISSIONS,
    canCreate: hasPermission(req.currentUser, PERMISSIONS.CREATE_USER),
    canUpdate: hasPermission(req.currentUser, PERMISSIONS.UPDATE_USER),
    canDelete: hasPermission(req.currentUser, PERMISSIONS.DELETE_USER),
    canAssignRole: hasPermission(req.currentUser, PERMISSIONS.ASSIGN_ROLE)
  };
}

async function index(req, res, next) {
  try {
    const users = await userStore.findAll();

    res.json({
      users,
      meta: getMeta(req)
    });
  } catch (error) {
    next(error);
  }
}

async function create(req, res, next) {
  const data = normalizeUserData(req);

  if (!isValidCreateData(data)) {
    return res.status(422).json({
      message: "Vui lòng nhập đầy đủ tên, email, mật khẩu và vai trò hợp lệ."
    });
  }

  try {
    const user = await userStore.create(data);
    return res.status(201).json(user);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email đã tồn tại."
      });
    }

    return next(error);
  }
}

async function update(req, res, next) {
  try {
    const user = await userStore.findById(req.params.id);

    if (!user) {
      return renderNotFound(res);
    }

    const data = normalizeUserData(req, user);

    if (!isValidUpdateData(data)) {
      return res.status(422).json({
        message: "Vui lòng nhập đầy đủ tên, email và vai trò hợp lệ."
      });
    }

    const updatedUser = await userStore.update(user.id, data);
    return res.json(updatedUser);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email đã tồn tại."
      });
    }

    return next(error);
  }
}

async function updatePermissions(req, res, next) {
  try {
    console.log('updatePermissions request body raw:', req.body, 'keys:', Object.keys(req.body), 'content-type:', req.headers['content-type']);

    const user = await userStore.findById(req.params.id);

    if (!user) {
      return renderNotFound(res);
    }

    const rawBody = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body;
    const permissions = Array.isArray(rawBody.permissions)
      ? rawBody.permissions.map(String)
      : [];
    const validPermissions = Object.values(PERMISSIONS);

    console.log('updatePermissions called:', req.params.id, permissions, 'rawBody:', rawBody, 'bodyType:', typeof req.body);

    if (!permissions.every((permission) => validPermissions.includes(permission))) {
      return res.status(422).json({
        message: "Danh sách quyền không hợp lệ."
      });
    }

    const updatedUser = await userStore.updatePermissions(user.id, permissions);
    console.log('updatePermissions result user', updatedUser && updatedUser.permissions);
    console.log('updatePermissions result toJSON', updatedUser?.toJSON ? updatedUser.toJSON() : updatedUser);
    return res.json(updatedUser?.toObject ? updatedUser.toObject() : updatedUser);
  } catch (error) {
    console.error('updatePermissions error:', error);
    return next(error);
  }
}

async function destroy(req, res, next) {
  if (req.params.id === req.currentUser.id) {
    return res.status(400).json({
      message: "Bạn không thể xóa tài khoản đang sử dụng."
    });
  }

  try {
    const deletedUser = await userStore.remove(req.params.id);

    if (!deletedUser) {
      return renderNotFound(res);
    }

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
}

function normalizeUserData(req, oldUser = {}) {
  const canAssignRole = hasPermission(req.currentUser, PERMISSIONS.ASSIGN_ROLE);

  return {
    name: req.body.name || "",
    email: req.body.email || "",
    password: req.body.password || "",
    role: canAssignRole ? req.body.role : oldUser.role || ROLES.USER,
    active: req.body.active === true,
    permissions: canAssignRole
      ? Array.isArray(req.body.permissions)
        ? req.body.permissions
        : oldUser.permissions || []
      : oldUser.permissions || []
  };
}

function isValidCreateData(data) {
  return isValidBaseData(data) && data.password.length >= 6;
}

function isValidUpdateData(data) {
  return isValidBaseData(data);
}

function isValidBaseData(data) {
  const roles = Object.values(ROLES);

  return Boolean(data.name.trim() && data.email.trim() && roles.includes(data.role));
}

function renderNotFound(res) {
  return res.status(404).json({
    message: "Không tìm thấy người dùng."
  });
}

module.exports = {
  index,
  create,
  update,
  updatePermissions,
  destroy
};
