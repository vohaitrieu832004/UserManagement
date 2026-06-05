import React, { useEffect, useMemo, useState } from "react";

import {
  createUser,
  deleteUser,
  getUsers,
  login,
  register,
  updateUser,
  updateUserPermissions
} from "./api/users";

const PERMISSIONS = {
  VIEW_USERS: "view_users",
  CREATE_USER: "create_user",
  UPDATE_USER: "update_user",
  DELETE_USER: "delete_user"
};

const permissionColumns = [
  { key: PERMISSIONS.VIEW_USERS, label: "VIEW_USER" },
  { key: PERMISSIONS.CREATE_USER, label: "CREATE_USER" },
  { key: PERMISSIONS.UPDATE_USER, label: "UPDATE_USER" },
  { key: PERMISSIONS.DELETE_USER, label: "DELETE_USER" }
];

const emptyUserForm = {
  name: "",
  email: "",
  password: "",
  role: "user",
  active: true
};

const emptyAuthForm = {
  name: "",
  email: "",
  password: ""
};

function getStoredSession() {
  try {
    return JSON.parse(localStorage.getItem("sgf-session")) || null;
  } catch (error) {
    return null;
  }
}

function App() {
  const [session, setSession] = useState(getStoredSession);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState(emptyAuthForm);
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [editingUserId, setEditingUserId] = useState(null);
  const [form, setForm] = useState(emptyUserForm);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(Boolean(session?.token));

  const token = session?.token;
  const currentUser = meta?.currentUser || session?.user;
  const roleLabels = meta?.roleLabels || {};
  const roles = meta?.roles || [];

  const hasRolePermission = (user, permission) =>
    Boolean(meta?.rolePermissions?.[user.role]?.includes(permission));

  const hasEffectivePermission = (user, permission) =>
    hasRolePermission(user, permission) || user.permissions?.includes(permission);

  const editingUser = useMemo(
    () => users.find((user) => user._id === editingUserId),
    [users, editingUserId]
  );

  useEffect(() => {
    if (token) {
      loadUsers(token);
    }
  }, [token]);

  async function loadUsers(activeToken) {
    try {
      setLoading(true);
      const data = await getUsers(activeToken);
      console.log('loadUsers response', data);
      setUsers(data.users);
      setMeta(data.meta);
      setMessage("");
      setMessageType("");
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
      if (error.message.toLowerCase().includes("đăng nhập")) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  }

  function persistSession(nextSession) {
    localStorage.setItem("sgf-session", JSON.stringify(nextSession));
    setSession(nextSession);
  }

  function handleAuthChange(event) {
    const { name, value } = event.target;

    setAuthForm((currentForm) => ({
      ...currentForm,
      [name]: value
    }));
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setMessage("");
    setMessageType("");
    try {
      if (authMode === "login") {
        const data = await login({
          email: authForm.email,
          password: authForm.password
        });

        persistSession(data);
        setAuthForm(emptyAuthForm);
      } else {
        // Registration: do not auto-login. Show success message and switch to login.
        await register(authForm);
        setMessage("Đăng ký thành công");
        setMessageType("success");
        setAuthForm(emptyAuthForm);
        setAuthMode("login");
      }
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    }
  }

  function switchAuthMode(nextMode) {
    setAuthMode(nextMode);
    setAuthForm(emptyAuthForm);
    setMessage("");
    setMessageType("");
  }

  function handleLogout() {
    localStorage.removeItem("sgf-session");
    setSession(null);
    setMeta(null);
    setUsers([]);
    setEditingUserId(null);
    setForm(emptyUserForm);
  }

  function handleChange(event) {
    const { name, value, checked, type } = event.target;

    setForm((currentForm) => ({
      ...currentForm,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  function startCreate() {
    setEditingUserId(null);
    setForm(emptyUserForm);
    setMessage("");
  }

  function startEdit(user) {
    setEditingUserId(user._id);
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      active: user.active
    });
    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      if (editingUserId) {
        await updateUser(token, editingUserId, form);
        setMessage("Cập nhật người dùng thành công.");
        setMessageType("success");
      } else {
        await createUser(token, form);
        setMessage("Thêm người dùng thành công.");
        setMessageType("success");
      }

      startCreate();
      await loadUsers(token);
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    }
  }

  async function handleDelete(userId) {
    const confirmed = window.confirm("Bạn có chắc muốn xóa người dùng này?");

    if (!confirmed) {
      return;
    }

    try {
      await deleteUser(token, userId);
      setMessage("Xóa người dùng thành công.");
      setMessageType("success");
      await loadUsers(token);
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    }
  }

  async function handleTogglePermission(user, permission) {
    if (!token || !meta?.canAssignRole) {
      return;
    }

    // allow admin to toggle explicit permissions for users (but not for themselves)
    if (user._id === currentUser?._id) {
      return;
    }

    const explicitPermissions = Array.isArray(user.permissions) ? user.permissions : [];
    const isChecked = explicitPermissions.includes(permission);

    const nextPermissions = isChecked
      ? explicitPermissions.filter((item) => item !== permission)
      : [...explicitPermissions, permission];

    try {
      console.log('PATCH permissions', user._id, nextPermissions);
      const res = await updateUserPermissions(token, user._id, nextPermissions);
      console.log('PATCH result', res);
      console.log('PATCH result raw', JSON.stringify(res));
      setUsers((currentUsers) =>
        currentUsers.map((currentUser) =>
          currentUser._id === user._id
            ? { ...currentUser, permissions: nextPermissions }
            : currentUser
        )
      );
      setMessage("Cập nhật quyền người dùng thành công.");
      setMessageType("success");
    } catch (error) {
      console.error('PATCH error', error);
      setMessage(error.message || String(error));
      setMessageType("error");
    }
  }

  if (!session) {
    return (
      <main className="auth-page">
        <section className="brand-hero">
          <nav className="brand-nav">
            <img
              className="brand-logo"
              src="https://sgfoods.com.vn/sites/all/themes/sgfood/logo.png"
              alt="Sài Gòn Food"
            />
            <a href="https://sgfoods.com.vn/" target="_blank" rel="noreferrer">
              sgfoods.com.vn
            </a>
          </nav>

          <div className="hero-copy">
            <span>Hệ thống nội bộ</span>
            <h1>Sài Gòn Food</h1>
          </div>
        </section>

        <section className="auth-panel">
          <div className="auth-card">
            <div className="auth-tabs">
              <button
                className={authMode === "login" ? "active" : ""}
                type="button"
                onClick={() => switchAuthMode("login")}
              >
                Đăng nhập
              </button>
              <button
                className={authMode === "register" ? "active" : ""}
                type="button"
                onClick={() => switchAuthMode("register")}
              >
                Đăng ký
              </button>
            </div>

            <form onSubmit={handleAuthSubmit}>
              <h2>{authMode === "login" ? "Đăng nhập tài khoản" : "Tạo tài khoản mới"}</h2>

              {message && (
                <div
                  className={`message ${
                    messageType === "error"
                      ? "error"
                      : messageType === "success"
                      ? "success"
                      : ""
                  }`}
                >
                  {message}
                </div>
              )}

              {authMode === "register" && (
                <label>
                  Họ tên
                  <input
                    name="name"
                    value={authForm.name}
                    onChange={handleAuthChange}
                    required
                  />
                </label>
              )}

              <label>
                Email
                <input
                  type="email"
                  name="email"
                  value={authForm.email}
                  onChange={handleAuthChange}
                  required
                />
              </label>

              <label>
                Mật khẩu
                <input
                  type="password"
                  name="password"
                  value={authForm.password}
                  onChange={handleAuthChange}
                  minLength="6"
                  required
                />
              </label>

              <button className="primary full" type="submit">
                {authMode === "login" ? "Đăng nhập" : "Đăng ký"}
              </button>
            </form>

            {/* <div className="demo-accounts">
              <strong>Tài khoản mẫu</strong>
              <span>admin@gmail.com / 123456</span>
              <span>manager@gmail.com / 123456</span>
              <span>user@gmail.com / 123456</span>
            </div> */}
            
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="page">
      <header className="topbar">
        <img
          className="brand-logo"
          src="https://sgfoods.com.vn/sites/all/themes/sgfood/logo.png"
          alt="Sài Gòn Food"
        />

        <div className="topbar-actions">
          {currentUser && (
            <div className="current-user">
              <span>Đang đăng nhập</span>
              <strong>{currentUser.name}</strong>
              <small>{roleLabels[currentUser.role] || currentUser.role}</small>
            </div>
          )}
          <button type="button" onClick={handleLogout}>
            Đăng xuất
          </button>
        </div>
      </header>

      <section className="dashboard-header">
        <div>
          <span className="eyebrow">User Management</span>
          <h1>Quản lý người dùng</h1>
        </div>
      </section>

      <section className="content">
        <div className="panel users-panel">
          <div className="panel-header">
            <h2>Danh sách tài khoản</h2>
            <button type="button" onClick={() => loadUsers(token)}>
              Làm mới
            </button>
          </div>

          {message && <div className="message">{message}</div>}

          {loading ? (
            <p>Đang tải dữ liệu...</p>
          ) : (
            <>
              <table>
              <thead>
                <tr>
                  <th>Tên</th>
                  <th>Email</th>
                  <th>Vai trò</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{roleLabels[user.role]}</td>
                    <td>
                      <span className={user.active ? "status active" : "status locked"}>
                        {user.active ? "Hoạt động" : "Khóa"}
                      </span>
                    </td>
                    <td className="actions">
                      {meta?.canUpdate && (
                        <button type="button" onClick={() => startEdit(user)}>
                          Sửa
                        </button>
                      )}

                      {meta?.canDelete && user._id !== currentUser?._id && (
                        <button
                          className="danger"
                          type="button"
                          onClick={() => handleDelete(user._id)}
                        >
                          Xóa
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

              {meta?.canAssignRole && (
              <div className="permissions-panel-bottom">
                <div className="panel-header">
                  <h2>Phân quyền người dùng</h2>
                </div>
                <div className="permissions-table-wrapper">
                  <table className="permissions-table">
                    <thead>
                      <tr>
                        <th>Tên</th>
                        <th>Email</th>
                        {permissionColumns.map((column) => (
                          <th key={column.key}>{column.label}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user._id}>
                          <td>{user.name}</td>
                          <td>{user.email}</td>
                          {permissionColumns.map((column) => {
                            const roleGrant = hasRolePermission(user, column.key);
                            const checked = hasEffectivePermission(user, column.key);

                            return (
                              <td key={column.key}>
                                <label className="permission-checkbox">
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      disabled={!meta?.canAssignRole || user._id === currentUser?._id}
                                      onChange={() => handleTogglePermission(user, column.key)}
                                    />
                                </label>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="form-note">
                  Admin có thể cấp quyền CRUD người dùng trực tiếp ở bảng này.
                </p>
              </div>
            )}
            </>
          )}
        </div>

        {(meta?.canCreate || editingUser) && (
          <form className="panel form" onSubmit={handleSubmit}>
            <div className="panel-header">
              <h2>
                {editingUserId ? "Sửa người dùng" : "Thêm người dùng"}
              </h2>
              {editingUserId && (
                <button type="button" onClick={startCreate}>
                  Hủy
                </button>
              )}
            </div>

            <label>
              Tên
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Email
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </label>

            {!editingUserId && (
              <label>
                Mật khẩu
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  minLength="6"
                  required
                />
              </label>
            )}

            <label>
              Vai trò
              <select
                name="role"
                value={form.role}
                onChange={handleChange}
                disabled={!meta?.canAssignRole}
              >
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {roleLabels[role]}
                  </option>
                ))}
              </select>
            </label>

            {meta?.canAssignRole && (
              <p className="form-note">
                Admin có toàn quyền CRUD người dùng (tạo, sửa, xóa).
              </p>
            )}

            <label className="checkbox">
              <input
                type="checkbox"
                name="active"
                checked={form.active}
                onChange={handleChange}
              />
              Hoạt động
            </label>

            <button className="primary" type="submit">
              {editingUserId ? "Cập nhật" : "Thêm mới"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}

export default App;
