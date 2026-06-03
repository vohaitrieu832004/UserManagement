const { ROLE_PERMISSIONS } = require("../constants/roles");

function hasPermission(user, permission) {
  if (!user || !user.active) {
    return false;
  }

  return ROLE_PERMISSIONS[user.role]?.includes(permission) || false;
}

module.exports = {
  hasPermission
};
