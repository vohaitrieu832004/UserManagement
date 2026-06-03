const { PERMISSIONS, ROLES, ROLE_LABELS } = require("../constants/roles");
const userStore = require("../data/user.store");
const { hasPermission } = require("../services/permission.service");

function getViewData(req, extra = {}) {
  return {
    currentUser: req.currentUser,
    users: userStore.findAll(),
    roles: Object.values(ROLES),
    roleLabels: ROLE_LABELS,
    canCreate: hasPermission(req.currentUser, PERMISSIONS.CREATE_USER),
    canUpdate: hasPermission(req.currentUser, PERMISSIONS.UPDATE_USER),
    canDelete: hasPermission(req.currentUser, PERMISSIONS.DELETE_USER),
    canAssignRole: hasPermission(req.currentUser, PERMISSIONS.ASSIGN_ROLE),
    ...extra
  };
}

function index(req, res) {
  res.render("users/index", getViewData(req));
}

function createForm(req, res) {
  res.render("users/form", getViewData(req, {
    title: "Thêm người dùng",
    formAction: `/users?as=${req.currentUser.id}`,
    user: {
      name: "",
      email: "",
      role: ROLES.USER,
      active: true
    }
  }));
}

function create(req, res) {
  const data = normalizeUserData(req);

  if (!isValidUserData(data)) {
    return res.status(422).render("users/form", getViewData(req, {
      title: "Thêm người dùng",
      formAction: `/users?as=${req.currentUser.id}`,
      user: data,
      error: "Vui lòng nhập đầy đủ tên, email và vai trò hợp lệ."
    }));
  }

  userStore.create(data);
  return res.redirect(`/users?as=${req.currentUser.id}`);
}

function editForm(req, res) {
  const user = userStore.findById(req.params.id);

  if (!user) {
    return renderNotFound(res, req);
  }

  return res.render("users/form", getViewData(req, {
    title: "Sửa người dùng",
    formAction: `/users/${user.id}?as=${req.currentUser.id}`,
    user
  }));
}

function update(req, res) {
  const user = userStore.findById(req.params.id);

  if (!user) {
    return renderNotFound(res, req);
  }

  const data = normalizeUserData(req, user);

  if (!isValidUserData(data)) {
    return res.status(422).render("users/form", getViewData(req, {
      title: "Sửa người dùng",
      formAction: `/users/${user.id}?as=${req.currentUser.id}`,
      user: { id: user.id, ...data },
      error: "Vui lòng nhập đầy đủ tên, email và vai trò hợp lệ."
    }));
  }

  userStore.update(user.id, data);
  return res.redirect(`/users?as=${req.currentUser.id}`);
}

function destroy(req, res) {
  if (Number(req.params.id) === req.currentUser.id) {
    return res.status(400).render("error", {
      title: "Bad request",
      message: "Bạn không thể xóa tài khoản đang sử dụng.",
      currentUser: req.currentUser
    });
  }

  userStore.remove(req.params.id);
  return res.redirect(`/users?as=${req.currentUser.id}`);
}

function normalizeUserData(req, oldUser = {}) {
  const canAssignRole = hasPermission(req.currentUser, PERMISSIONS.ASSIGN_ROLE);

  return {
    name: req.body.name || "",
    email: req.body.email || "",
    role: canAssignRole ? req.body.role : oldUser.role || ROLES.USER,
    active: req.body.active
  };
}

function isValidUserData(data) {
  const roles = Object.values(ROLES);

  return Boolean(
    data.name.trim() &&
      data.email.trim() &&
      roles.includes(data.role)
  );
}

function renderNotFound(res, req) {
  return res.status(404).render("error", {
    title: "Not found",
    message: "Không tìm thấy người dùng.",
    currentUser: req.currentUser
  });
}

module.exports = {
  index,
  createForm,
  create,
  editForm,
  update,
  destroy
};
