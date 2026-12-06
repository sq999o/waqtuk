// routes/accounts.js - the accounts slice: sign-in, sharing requests and admin user management.
// Owner: Dev 4. Every handler: sign-in and role (middleware), validate, database, answer.
const crypto = require("crypto");
const express = require("express");
const User = require("../models/User");
const Goal = require("../models/Goal");
const Category = require("../models/Category");
const SharingRequest = require("../models/SharingRequest");
const currentUser = require("../middleware/currentUser");
const requireRole = require("../middleware/requireRole");
const {
  messages, normalizeEmail, validateLogin, validateRegistration, validateSharingRequest,
  validateTransition, validateAccept, validateUserFilters, validateManageable,
  validateUserDetails, validateStatusChange
} = require("../validators/account");
const { makeId } = require("../shared/ids");
const { TODAY } = require("../shared/time");
const { clean, cleanAll } = require("../shared/clean");
const { fail, failFromException } = require("../shared/http");
const { isHashed, hashPassword, verifyPassword } = require("../shared/password");

const router = express.Router();

// The seed inserts the records in file order, and _id starts with the creation time, so sorting
// by _id gives the order in which the requests were made. -1 puts the newest first.
const NEWEST_FIRST = { _id: -1 };
const OLDEST_FIRST = { _id: 1 };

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
      // Only the salted hash is stored (shared/password.js); the plain password is not kept.
      password: await hashPassword(body.password),
      role: role,
      status: "active"
    });

    res.status(201).json({ user: publicUser(user) });
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

// Checks the password against the stored salted hash.
// A user saved before passwords were hashed (a database seeded with the older code) still has
// the plain value: it is compared once in constant time and, if it matches, replaced by its hash
// at once, so the next sign-in uses the hash. `npm run hash-passwords` converts all such users
// in one step; after it (or after a new seed) no plain value is left and this branch never runs.
async function passwordMatches(user, password) {
  if (isHashed(user.password)) return verifyPassword(password, user.password);

  const stored = Buffer.from(String(user.password));
  const given = Buffer.from(String(password));
  const same = stored.length === given.length && crypto.timingSafeEqual(stored, given);

  if (same) await User.updateOne({ id: user.id }, { $set: { password: await hashPassword(password) } });

  return same;
}

// Order of checks: missing fields (400), wrong email or password (401), suspended (403).
// A wrong email and a wrong password give the same answer, so nobody can test which emails exist.
router.post("/auth/login", async function (req, res) {
  try {
    const check = validateLogin(req.body);

    if (!check.ok) return fail(res, 400, check.error);

    const user = await User.findOne({ email: normalizeEmail(req.body.email) });

    if (user === null || !(await passwordMatches(user, req.body.password))) {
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

// ---------------------------------------------------------------------------------------------
// Student sharing requests: /api/sharing
// ---------------------------------------------------------------------------------------------
router.use("/sharing", currentUser, requireRole("student"));

router.get("/sharing", async function (req, res) {
  try {
    const requests = await SharingRequest.find({ studentId: req.user.id }).sort(NEWEST_FIRST);

    res.json(cleanAll(requests));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

router.post("/sharing", async function (req, res) {
  try {
    const body = req.body;
    const mentor = await User.findOne({ id: body.mentorId });
    const goals = await Goal.find({ studentId: req.user.id });
    const requests = await SharingRequest.find({ studentId: req.user.id });
    const check = validateSharingRequest(body, {
      studentId: req.user.id, mentor: mentor, goals: goals, requests: requests
    });

    if (!check.ok) return fail(res, 400, check.error);

    const request = await SharingRequest.create({
      id: makeId("r"),
      studentId: req.user.id, // from the signed-in user, never from the body
      mentorId: mentor.id,
      from: body.from,
      to: body.to,
      // A value chosen twice is kept once.
      scope: [...new Set(body.scope)],
      goalIds: [...new Set(body.goalIds)],
      status: "pending"
    });

    res.status(201).json(clean(request));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

// One status change of a request: find it with its owner in the filter (404 when missing or not
// his), check it is still in the expected status (400), then save the new status and the day.
// ownerField is "studentId" or "mentorId".
async function changeStatus(req, res, ownerField, check, nextStatus) {
  try {
    const filter = { id: req.params.id };

    filter[ownerField] = req.user.id;

    const request = await SharingRequest.findOne(filter);

    if (request === null) return fail(res, 404, "Not found.");

    const result = await check(request);

    if (!result.ok) return fail(res, 400, result.error);

    await SharingRequest.updateOne({ id: request.id }, {
      $set: { status: nextStatus, decidedOn: TODAY }
    });

    const saved = await SharingRequest.findOne({ id: request.id });

    res.json(clean(saved));
  }
  catch (ex) {
    failFromException(res, ex);
  }
}

// A pending request is cancelled; an accepted one is revoked.
router.put("/sharing/:id/cancel", function (req, res) {
  return changeStatus(req, res, "studentId", r => validateTransition(r, "pending"), "cancelled");
});

router.put("/sharing/:id/revoke", function (req, res) {
  return changeStatus(req, res, "studentId", r => validateTransition(r, "accepted"), "revoked");
});

// ---------------------------------------------------------------------------------------------
// Mentor requests: /api/mentor/requests
// ---------------------------------------------------------------------------------------------
router.use("/mentor/requests", currentUser, requireRole("mentor"));

// Each request comes with the student's mentor-facing name only: never his real name, email
// or password. A pending or accepted request also lists the goals it shares (category name,
// week, target and direction), so the mentor can decide what he is accepting; a closed request
// lists none.
router.get("/mentor/requests", async function (req, res) {
  try {
    const requests = await SharingRequest.find({ mentorId: req.user.id }).sort(OLDEST_FIRST);
    const studentIds = requests.map(r => r.studentId);
    const students = await User.find({ id: { $in: studentIds } });
    const open = requests.filter(r => ["pending", "accepted"].includes(r.status));
    const goals = await Goal.find({ id: { $in: open.flatMap(r => r.goalIds) } });
    const categories = await Category.find({ id: { $in: goals.map(g => g.categoryId) } });

    function sharedGoals(request) {
      if (!open.includes(request)) return [];

      return request.goalIds
        .map(id => goals.find(g => g.id === id && g.studentId === request.studentId))
        .filter(goal => goal !== undefined)
        .map(function (goal) {
          const category = categories.find(c => c.id === goal.categoryId);

          return {
            id: goal.id,
            categoryId: goal.categoryId,
            categoryName: category ? category.name : "",
            weekStart: goal.weekStart,
            targetMinutes: goal.targetMinutes,
            direction: goal.direction
          };
        });
    }

    const result = requests.map(function (request) {
      const student = students.find(s => s.id === request.studentId);

      return {
        ...clean(request),
        student: { id: request.studentId, mentorName: student ? student.mentorName : "" },
        goals: sharedGoals(request)
      };
    });

    res.json(result);
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

router.put("/mentor/requests/:id/accept", function (req, res) {
  return changeStatus(req, res, "mentorId", async function (request) {
    const student = await User.findOne({ id: request.studentId });
    const goals = await Goal.find({ studentId: request.studentId });
    const requests = await SharingRequest.find({ studentId: request.studentId });

    return validateAccept(request, { student: student, goals: goals, requests: requests });
  }, "accepted");
});

router.put("/mentor/requests/:id/decline", function (req, res) {
  return changeStatus(req, res, "mentorId", r => validateTransition(r, "pending"), "declined");
});

router.put("/mentor/requests/:id/end", function (req, res) {
  return changeStatus(req, res, "mentorId", r => validateTransition(r, "accepted"), "ended");
});

// ---------------------------------------------------------------------------------------------
// Admin user management: /api/admin/users
// ---------------------------------------------------------------------------------------------
router.use("/admin/users", currentUser, requireRole("admin"));

// Students and mentors (the page never lists administrators). Optional filters:
// search (part of the name or the email, any case), role (all, student, mentor) and
// status (all, active, suspended).
router.get("/admin/users", async function (req, res) {
  try {
    const query = req.query;
    const check = validateUserFilters(query);

    if (!check.ok) return fail(res, 400, check.error);

    const filter = { role: { $in: ["student", "mentor"] } };

    if (query.role !== undefined && query.role !== "all") filter.role = query.role;
    if (query.status !== undefined && query.status !== "all") filter.status = query.status;

    const users = await User.find(filter).sort(OLDEST_FIRST);
    const search = String(query.search || "").trim().toLowerCase();
    const shown = users.filter(u => (u.name + " " + u.email).toLowerCase().includes(search));

    res.json(shown.map(publicUser));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

// Only name and email can change; a field that is not sent keeps its value.
// The role, status and password in the body are ignored.
router.put("/admin/users/:id", async function (req, res) {
  try {
    const user = await User.findOne({ id: req.params.id });

    if (user === null) return fail(res, 404, "Not found.");

    const manageable = validateManageable(user);

    if (!manageable.ok) return fail(res, 403, manageable.error);

    const pick = (value, oldValue) => (value === undefined ? oldValue : value);
    const changes = {
      name: pick(req.body.name, user.name),
      email: pick(req.body.email, user.email)
    };
    const users = await User.find({});
    const check = validateUserDetails(changes, { user: user, users: users });

    if (!check.ok) return fail(res, 400, check.error);

    await User.updateOne({ id: user.id }, {
      $set: { name: changes.name.trim(), email: normalizeEmail(changes.email) }
    });

    const saved = await User.findOne({ id: user.id });

    res.json(publicUser(saved));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

// Suspending also ends the user's sharing: pending requests become cancelled and accepted ones
// revoked, whether the user is the student or the mentor of the request. Reactivating does not
// bring them back: sharing needs a new request and a new acceptance.
// The reason is required, but the kit's User model has no field for it, so it is not stored.
router.put("/admin/users/:id/status", async function (req, res) {
  try {
    const user = await User.findOne({ id: req.params.id });

    if (user === null) return fail(res, 404, "Not found.");

    const manageable = validateManageable(user);

    if (!manageable.ok) return fail(res, 403, manageable.error);

    const status = req.body.status;
    const check = validateStatusChange(user, status, req.body.reason);

    if (!check.ok) return fail(res, 400, check.error);

    await User.updateOne({ id: user.id }, { $set: { status: status } });

    if (status === "suspended") {
      const ofUser = [{ studentId: user.id }, { mentorId: user.id }];

      await SharingRequest.updateMany(
        { $or: ofUser, status: "pending" },
        { $set: { status: "cancelled", decidedOn: TODAY } }
      );
      await SharingRequest.updateMany(
        { $or: ofUser, status: "accepted" },
        { $set: { status: "revoked", decidedOn: TODAY } }
      );
    }

    const saved = await User.findOne({ id: user.id });

    res.json(publicUser(saved));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

module.exports = router;
