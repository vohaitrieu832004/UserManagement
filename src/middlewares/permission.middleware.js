const { hasPermission } = require("../services/permission.service");

function requirePermission(permission) {
  return (req, res, next) => {
    if (hasPermission(req.currentUser, permission)) {
      return next();
    }

    return res.status(403).render("error", {
      title: "Forbidden",
      message: "Bạn không có quyền thực hiện thao tác này.",
      currentUser: req.currentUser
    });
  };
}

module.exports = {
  requirePermission
};
