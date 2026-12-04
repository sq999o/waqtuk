// routes/accounts.js - the accounts slice: sign-in (sharing and admin users follow).
// Owner: Dev 4. Every handler: sign-in and role (middleware), validate, database, answer.
const express = require("express");
const User = require("../models/User");
const { messages, normalizeEmail, validateLogin, validateRegistration } = require("../validators/account");
const { makeId } = require("../shared/ids");
const { clean } = require("../shared/clean");
const { fail, failFromException } = require("../shared/http");

const router = express.Router();

// The user as a page may see it: no _id, no __v and never the password.
function publicUser(user) {
  const record = clean(user);

  delete record.password;

  return record;
}

// ---------------------------------------------------------------------------------------------
// Sign-in: /api/auth (public, no X-User-Id header)
// ---------------------------------------------------------------------------------------------

router.post("/auth/register", async function (req, res) {
  try {
    const body = req.body;
    const users = await User.find({});
    const check = validateRegistration(body, { users: users });

    if (!check.ok) return fail(res, 400, check.error);

    const role = body.role === undefined ? "student" : body.role;
    const name = body.name.trim();
    const user = await User.create({
      id: makeId(role === "student" ? "s" : "m"),
      name: name,
      // A student starts with his own name as the name mentors see; he can change it later.
      mentorName: role === "student" ? name : "",
      email: normalizeEmail(body.email),
      password: body.password,
      role: role,
      status: "active"
    });

    res.status(201).json({ user: publicUser(user) });
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

// Order of checks: missing fields (400), wrong email or password (401), suspended (403).
// A wrong email and a wrong password give the same answer, so nobody can test which emails exist.
router.post("/auth/login", async function (req, res) {
  try {
    const check = validateLogin(req.body);

    if (!check.ok) return fail(res, 400, check.error);

    const user = await User.findOne({ email: normalizeEmail(req.body.email) });

    if (user === null || user.password !== req.body.password) {
      return fail(res, 401, messages.invalidCredentials);
    }

    if (user.status === "suspended") {
      return fail(res, 403, messages.suspended);
    }

    res.json({ user: publicUser(user) });
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

module.exports = router;
