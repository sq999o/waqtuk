// middleware/requireRole.js  (FROZEN)
// Use after currentUser:  router.get("/x", currentUser, requireRole("admin"), handler)
const { fail } = require("../shared/http");

function requireRole(...roles) {
  return function (req, res, next) {
    if (!req.user || !roles.includes(req.user.role)) {
      return fail(res, 403, "You are not allowed to do this.");
    }

    next();
  };
}

module.exports = requireRole;
