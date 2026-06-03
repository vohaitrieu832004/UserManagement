const express = require("express");

const userController = require("../controllers/user.controller");
const { PERMISSIONS } = require("../constants/roles");
const { requirePermission } = require("../middlewares/permission.middleware");

const router = express.Router();

router.get("/", requirePermission(PERMISSIONS.VIEW_USERS), userController.index);
router.get("/new", requirePermission(PERMISSIONS.CREATE_USER), userController.createForm);
router.post("/", requirePermission(PERMISSIONS.CREATE_USER), userController.create);
router.get("/:id/edit", requirePermission(PERMISSIONS.UPDATE_USER), userController.editForm);
router.post("/:id", requirePermission(PERMISSIONS.UPDATE_USER), userController.update);
router.post("/:id/delete", requirePermission(PERMISSIONS.DELETE_USER), userController.destroy);

module.exports = router;
