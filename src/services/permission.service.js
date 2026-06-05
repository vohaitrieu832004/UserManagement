const { ROLE_PERMISSIONS } = require("../constants/roles");

function hasPermission(user, permission) {
  if (!user || !user.active) {
    return false;
  }

  const rolePermissions = ROLE_PERMISSIONS[user.role] || [];
  const explicitPermissions = Array.isArray(user.permissions) ? user.permissions : [];

  return rolePermissions.includes(permission) || explicitPermissions.includes(permission);
}

module.exports = {
  hasPermission
};
