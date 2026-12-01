// middleware/currentUser.js  (FROZEN)
// Who is calling? The front end sends the signed-in user's id in the header "X-User-Id"
// (the id that login returned). Missing or unknown -> 401. Suspended -> 403.
// On success the user record is available as req.user.
const User = require("../models/User");
const { fail, failFromException } = require("../shared/http");

async function currentUser(req, res, next) {
  const userId = req.get("X-User-Id");

  if (!userId) {
    return fail(res, 401, "Sign in required.");
  }

  try {
    const user = await User.findOne({ id: userId });

    if (user === null) {
      return fail(res, 401, "Sign in required.");
    }

    if (user.status === "suspended") {
      return fail(res, 403, "This account is suspended.");
    }

    req.user = user;
    next();
  }
  catch (ex) {
    failFromException(res, ex);
  }
}

module.exports = currentUser;
