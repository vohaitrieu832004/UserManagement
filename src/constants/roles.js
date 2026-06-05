const ROLES = {
  ADMIN: "admin",
  MANAGER: "manager",
  USER: "user"
};

const PERMISSIONS = {
  VIEW_USERS: "view_users",
  CREATE_USER: "create_user",
  UPDATE_USER: "update_user",
  DELETE_USER: "delete_user",
  ASSIGN_ROLE: "assign_role"
};

// Admin được toàn quyền quản lý người dùng, bao gồm CRUD tài khoản người dùng.
const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: [
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.CREATE_USER,
    PERMISSIONS.UPDATE_USER,
    PERMISSIONS.DELETE_USER,
    PERMISSIONS.ASSIGN_ROLE
  ],
  [ROLES.MANAGER]: [
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.CREATE_USER,
    PERMISSIONS.UPDATE_USER
  ],
  [ROLES.USER]: [PERMISSIONS.VIEW_USERS]
};

const ROLE_LABELS = {
  [ROLES.ADMIN]: "Admin",
  [ROLES.MANAGER]: "Manager",
  [ROLES.USER]: "User"
};

module.exports = {
  ROLES,
  PERMISSIONS,
  ROLE_PERMISSIONS,
  ROLE_LABELS
};
