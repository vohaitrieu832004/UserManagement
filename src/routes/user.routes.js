const express = require("express");

const userController = require("../controllers/user.controller");
const { PERMISSIONS } = require("../constants/roles");
const { requirePermission } = require("../middlewares/permission.middleware");

const router = express.Router();

router.get("/", requirePermission(PERMISSIONS.VIEW_USERS), userController.index);
router.post("/", requirePermission(PERMISSIONS.CREATE_USER), userController.create);
router.put("/:id", requirePermission(PERMISSIONS.UPDATE_USER), userController.update);
router.patch(
  "/:id/permissions",
  requirePermission(PERMISSIONS.ASSIGN_ROLE),
  userController.updatePermissions
);
router.delete("/:id", requirePermission(PERMISSIONS.DELETE_USER), userController.destroy);

module.exports = router;
