const { hasPermission } = require("../services/permission.service");

function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.currentUser?.active) {
      return res.status(401).json({
        message: "Vui lòng đăng nhập để tiếp tục."
      });
    }

    if (hasPermission(req.currentUser, permission)) {
      return next();
    }

    return res.status(403).json({
      message: "Bạn không có quyền thực hiện thao tác này."
    });
  };
}

module.exports = {
  requirePermission
};
