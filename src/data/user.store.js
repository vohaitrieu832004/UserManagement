const { ROLES } = require("../constants/roles");

let nextId = 4;

const users = [
  {
    id: 1,
    name: "Admin",
    email: "admin@example.com",
    role: ROLES.ADMIN,
    active: true
  },
  {
    id: 2,
    name: "Manager",
    email: "manager@example.com",
    role: ROLES.MANAGER,
    active: true
  },
  {
    id: 3,
    name: "User",
    email: "user@example.com",
    role: ROLES.USER,
    active: true
  }
];

function findAll() {
  return users;
}

function findById(id) {
  return users.find((user) => user.id === Number(id));
}

function create(data) {
  const user = {
    id: nextId,
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    role: data.role,
    active: data.active === "on" || data.active === true
  };

  nextId += 1;
  users.push(user);

  return user;
}

function update(id, data) {
  const user = findById(id);

  if (!user) {
    return null;
  }

  user.name = data.name.trim();
  user.email = data.email.trim().toLowerCase();
  user.role = data.role;
  user.active = data.active === "on" || data.active === true;

  return user;
}

function remove(id) {
  const index = users.findIndex((user) => user.id === Number(id));

  if (index === -1) {
    return false;
  }

  users.splice(index, 1);
  return true;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove
};
