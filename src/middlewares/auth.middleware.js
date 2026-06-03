const userStore = require("../data/user.store");

function attachCurrentUser(req, res, next) {
  const userId = req.query.as || req.headers["x-user-id"] || 1;
  const currentUser = userStore.findById(userId) || userStore.findById(1);

  req.currentUser = currentUser;
  res.locals.currentUser = currentUser;
  next();
}

module.exports = {
  attachCurrentUser
};
