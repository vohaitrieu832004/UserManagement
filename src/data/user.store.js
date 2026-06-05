const User = require("../models/user.model");
const { hashPassword } = require("../services/password.service");

function findAll() {
  return User.find().sort({ createdAt: 1 });
}

function findById(id) {
  return User.findById(id);
}

function findByEmailWithPassword(email) {
  return User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
}

function findAdmin() {
  return User.findOne({ role: "admin", active: true });
}

async function create(data) {
  const userData = {
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    role: data.role,
    active: data.active === true
  };

  if (data.password) {
    userData.passwordHash = await hashPassword(data.password);
  }

  if (Array.isArray(data.permissions)) {
    userData.permissions = data.permissions;
  }

  return User.create(userData);
}

function update(id, data) {
  const userData = {
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    role: data.role,
    active: data.active === true
  };

  if (Array.isArray(data.permissions)) {
    userData.permissions = data.permissions;
  }

  return User.findByIdAndUpdate(
    id,
    userData,
    { new: true, runValidators: true }
  );
}

async function updatePermissions(id, permissions) {
  await User.findByIdAndUpdate(
    id,
    { $set: { permissions } },
    { new: true, runValidators: true, context: 'query' }
  );
  return User.findById(id);
}

function remove(id) {
  return User.findByIdAndDelete(id);
}

module.exports = {
  findAll,
  findById,
  findByEmailWithPassword,
  findAdmin,
  create,
  update,
  updatePermissions,
  remove
};
