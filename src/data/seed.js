const { ROLES } = require("../constants/roles");
const User = require("../models/user.model");
const { hashPassword } = require("../services/password.service");

const defaultUsers = [
  {
    name: "Admin",
    email: "admin@gmail.com",
    password: "123456",
    role: ROLES.ADMIN,
    active: true
  },
  {
    name: "Manager",
    email: "manager@gmail.com",
    password: "123456",
    role: ROLES.MANAGER,
    active: true
  },
  {
    name: "User",
    email: "user@gmail.com",
    password: "123456",
    role: ROLES.USER,
    active: true
  }
];

const legacySeedEmailsByRole = {
  [ROLES.ADMIN]: "admin@example.com",
  [ROLES.MANAGER]: "manager@example.com",
  [ROLES.USER]: "user@example.com"
};

async function seedUsers() {
  const totalUsers = await User.countDocuments();

  if (totalUsers > 0) {
    await Promise.all(
      defaultUsers.map(async (defaultUser) => {
        const existingUser = await User.findOne({
          $or: [
            { email: defaultUser.email },
            { email: legacySeedEmailsByRole[defaultUser.role] }
          ]
        }).select("+passwordHash");

        if (existingUser) {
          existingUser.name = defaultUser.name;
          existingUser.email = defaultUser.email;
          existingUser.role = defaultUser.role;
          existingUser.active = true;
          existingUser.passwordHash = await hashPassword(defaultUser.password);
          await existingUser.save();
        }
      })
    );
    return;
  }

  const users = await Promise.all(
    defaultUsers.map(async (defaultUser) => ({
      name: defaultUser.name,
      email: defaultUser.email,
      passwordHash: await hashPassword(defaultUser.password),
      role: defaultUser.role,
      active: defaultUser.active
    }))
  );

  await User.insertMany(users);
}

module.exports = {
  seedUsers
};
