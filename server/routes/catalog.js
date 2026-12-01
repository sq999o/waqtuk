// routes/catalog.js - the catalog slice: categories, announcements and profile. Owner: Dev 2.
// Every handler: sign-in and role (middleware), validate, database, answer.
const express = require("express");
const Category = require("../models/Category");
const Activity = require("../models/Activity");
const Goal = require("../models/Goal");
const Announcement = require("../models/Announcement");
const User = require("../models/User");
const currentUser = require("../middleware/currentUser");
const requireRole = require("../middleware/requireRole");
const {
  messages, validateCategoryName, validateCategoryDelete, validateActive, validateAnnouncement, validateProfile
} = require("../validators/category");
const { makeId } = require("../shared/ids");
const { TODAY } = require("../shared/time");
const { clean, cleanAll } = require("../shared/clean");
const { fail, failFromException } = require("../shared/http");

const router = express.Router();

// Same palette as Phase 4: a new category takes the first colour its list does not use yet,
// so the charts can tell the categories apart.
const COLORS = ["#8FB3D9", "#E58FB0", "#6CC3D6", "#F29E6D", "#7FC8A9", "#C59FE0", "#E2C35B", "#9AA7F0"];

function nextColor(categories) {
  const used = categories.map(c => c.color);
  const free = COLORS.find(color => !used.includes(color));

  return free || COLORS[categories.length % COLORS.length];
}

// The seed inserts documents in parallel, so MongoDB's natural order changes from one seed to
// the next. _id starts with its creation time (in seconds), and the seed builds its records in
// file order, so sorting by _id keeps the seed order and puts later categories after them.
const SEED_ORDER = { _id: 1 };

// ---------------------------------------------------------------------------------------------
// Student categories: /api/categories
// ---------------------------------------------------------------------------------------------
router.use("/categories", currentUser, requireRole("student"));

// The categories this student can choose: active defaults first, then his own.
router.get("/categories", async function (req, res) {
  try {
    const defaults = await Category.find({ type: "default", active: true }).sort(SEED_ORDER);
    const own = await Category.find({ type: "custom", ownerId: req.user.id }).sort(SEED_ORDER);

    res.json(cleanAll([...defaults, ...own]));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

router.post("/categories", async function (req, res) {
  try {
    const name = req.body.name;
    const categories = await Category.find({});
    const check = validateCategoryName(name, { categories: categories, ownerId: req.user.id });

    if (!check.ok) return fail(res, 400, check.error);

    const visible = categories.filter(c => c.type === "default" || c.ownerId === req.user.id);
    const category = await Category.create({
      id: makeId("c"),
      name: name.trim(),
      color: nextColor(visible),
      type: "custom",
      active: true,
      ownerId: req.user.id          // from the signed-in user, never from the body
    });

    res.status(201).json(clean(category));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

// Missing -> 404. A default category or another student's -> 403.
async function findOwnCategory(req, res) {
  const category = await Category.findOne({ id: req.params.id });

  if (category === null) {
    fail(res, 404, "Not found.");
    return null;
  }

  if (category.type !== "custom" || category.ownerId !== req.user.id) {
    fail(res, 403, "You are not allowed to do this.");
    return null;
  }

  return category;
}

router.put("/categories/:id", async function (req, res) {
  try {
    const category = await findOwnCategory(req, res);

    if (category === null) return;

    const name = req.body.name;
    const categories = await Category.find({});
    const check = validateCategoryName(name, { categories: categories, ownerId: req.user.id, exceptId: category.id });

    if (!check.ok) return fail(res, 400, check.error);

    await Category.updateOne({ id: category.id }, { $set: { name: name.trim() } });

    const saved = await Category.findOne({ id: category.id });

    res.json(clean(saved));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

// How many of this student's activities and goals use the category (for the delete dialog).
// The student may ask about a default category or his own; anything else is not found.
router.get("/categories/:id/usage", async function (req, res) {
  try {
    const category = await Category.findOne({
      id: req.params.id,
      $or: [{ type: "default" }, { ownerId: req.user.id }]
    });

    if (category === null) return fail(res, 404, "Not found.");

    const activities = await Activity.find({ studentId: req.user.id, categoryId: category.id });
    const goals = await Goal.find({ studentId: req.user.id, categoryId: category.id });

    res.json({ activities: activities.length, goals: goals.length });
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

// DELETE /api/categories/:id?reassignTo=cat-work
// A used category needs reassignTo: its activities and goals move there first, then it is deleted.
router.delete("/categories/:id", async function (req, res) {
  try {
    const category = await findOwnCategory(req, res);

    if (category === null) return;

    const reassignTo = req.query.reassignTo;
    const activities = await Activity.find({ studentId: req.user.id });
    const goals = await Goal.find({ studentId: req.user.id });
    const categories = await Category.find({});
    const check = validateCategoryDelete({
      categoryId: category.id,
      reassignTo: reassignTo,
      ownerId: req.user.id,
      categories: categories,
      activities: activities,
      goals: goals
    });

    if (!check.ok) return fail(res, 400, check.error);

    const used = { studentId: req.user.id, categoryId: category.id };

    if (reassignTo) {
      await Activity.updateMany(used, { $set: { categoryId: reassignTo } });
      await Goal.updateMany(used, { $set: { categoryId: reassignTo } });
    }

    await Category.deleteOne({ id: category.id });

    res.sendStatus(204);
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

// ---------------------------------------------------------------------------------------------
// Default categories (administrator): /api/admin/categories
// ---------------------------------------------------------------------------------------------
router.use("/admin/categories", currentUser, requireRole("admin"));

// Every default category, active or not, in seed order.
router.get("/admin/categories", async function (req, res) {
  try {
    const defaults = await Category.find({ type: "default" }).sort(SEED_ORDER);

    res.json(cleanAll(defaults));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

router.post("/admin/categories", async function (req, res) {
  try {
    const name = req.body.name;
    const categories = await Category.find({});
    const check = validateCategoryName(name, { categories: categories, ownerId: null });

    if (!check.ok) return fail(res, 400, check.error);

    const defaults = categories.filter(c => c.type === "default");
    const category = await Category.create({
      id: makeId("c"),
      name: name.trim(),
      color: nextColor(defaults),
      type: "default",
      active: true,
      ownerId: null
    });

    res.status(201).json(clean(category));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

router.put("/admin/categories/:id", async function (req, res) {
  try {
    const category = await Category.findOne({ id: req.params.id, type: "default" });

    if (category === null) return fail(res, 404, "Not found.");

    const name = req.body.name;
    const categories = await Category.find({});
    const check = validateCategoryName(name, { categories: categories, ownerId: null, exceptId: category.id });

    if (!check.ok) return fail(res, 400, check.error);

    await Category.updateOne({ id: category.id }, { $set: { name: name.trim() } });

    const saved = await Category.findOne({ id: category.id });

    res.json(clean(saved));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

// Body { "active": false } hides the category from the students' lists; their old records keep it.
router.put("/admin/categories/:id/active", async function (req, res) {
  try {
    const active = req.body.active;
    const check = validateActive(active);

    if (!check.ok) return fail(res, 400, check.error);

    const category = await Category.findOne({ id: req.params.id, type: "default" });

    if (category === null) return fail(res, 404, "Not found.");

    await Category.updateOne({ id: category.id }, { $set: { active: active } });

    const saved = await Category.findOne({ id: category.id });

    res.json(clean(saved));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

// ---------------------------------------------------------------------------------------------
// Announcements: /api/announcements (students and mentors), /api/admin/announcements
// ---------------------------------------------------------------------------------------------

// Newest first; two items of the same day keep the order they were created in.
const NEWEST_FIRST = { date: -1, _id: 1 };

// The audience value that each role reads, besides "all".
const AUDIENCE_OF_ROLE = { student: "students", mentor: "mentors" };

router.get("/announcements", currentUser, requireRole("student", "mentor"), async function (req, res) {
  try {
    const audience = AUDIENCE_OF_ROLE[req.user.role];
    const announcements = await Announcement.find({
      status: "published",
      audience: { $in: [audience, "all"] }
    }).sort(NEWEST_FIRST);

    res.json(cleanAll(announcements));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

router.use("/admin/announcements", currentUser, requireRole("admin"));

// Every announcement, drafts and unpublished ones included.
router.get("/admin/announcements", async function (req, res) {
  try {
    const announcements = await Announcement.find({}).sort(NEWEST_FIRST);

    res.json(cleanAll(announcements));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

// A new announcement is always a draft dated today (same as Phase 4).
router.post("/admin/announcements", async function (req, res) {
  try {
    const body = req.body;
    const check = validateAnnouncement(body);

    if (!check.ok) return fail(res, 400, check.error);

    const announcement = await Announcement.create({
      id: makeId("n"),
      title: body.title.trim(),
      body: body.body.trim(),
      audience: body.audience,
      status: "draft",
      date: TODAY
    });

    res.status(201).json(clean(announcement));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

// Changes title, body and audience; a field that is not sent keeps its value. The status stays.
router.put("/admin/announcements/:id", async function (req, res) {
  try {
    const announcement = await Announcement.findOne({ id: req.params.id });

    if (announcement === null) return fail(res, 404, "Not found.");

    const pick = (value, oldValue) => (value === undefined ? oldValue : value);
    const merged = {
      title: pick(req.body.title, announcement.title),
      body: pick(req.body.body, announcement.body),
      audience: pick(req.body.audience, announcement.audience)
    };
    const check = validateAnnouncement(merged);

    if (!check.ok) return fail(res, 400, check.error);

    await Announcement.updateOne({ id: announcement.id }, {
      $set: { title: merged.title.trim(), body: merged.body.trim(), audience: merged.audience }
    });

    const saved = await Announcement.findOne({ id: announcement.id });

    res.json(clean(saved));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

// Publishing (again) sets the publication date to today.
router.put("/admin/announcements/:id/publish", async function (req, res) {
  try {
    const announcement = await Announcement.findOne({ id: req.params.id });

    if (announcement === null) return fail(res, 404, "Not found.");

    await Announcement.updateOne({ id: announcement.id }, { $set: { status: "published", date: TODAY } });

    const saved = await Announcement.findOne({ id: announcement.id });

    res.json(clean(saved));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

// Only a published announcement can be unpublished (same as Phase 4).
router.put("/admin/announcements/:id/unpublish", async function (req, res) {
  try {
    const announcement = await Announcement.findOne({ id: req.params.id });

    if (announcement === null) return fail(res, 404, "Not found.");

    if (announcement.status !== "published") return fail(res, 400, messages.announcementUnavailable);

    await Announcement.updateOne({ id: announcement.id }, { $set: { status: "unpublished" } });

    const saved = await Announcement.findOne({ id: announcement.id });

    res.json(clean(saved));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

// ---------------------------------------------------------------------------------------------
// Profile of the signed-in user: /api/me (every role)
// ---------------------------------------------------------------------------------------------

// The user as the page sees it: no _id, no __v and never the password.
function publicUser(user) {
  const record = clean(user);

  delete record.password;

  return record;
}

router.get("/me", currentUser, async function (req, res) {
  try {
    res.json(publicUser(req.user));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

// Only name and email can change; a field that is not sent keeps its value.
// The role, status and password in the body are ignored.
router.put("/me", currentUser, async function (req, res) {
  try {
    const user = req.user;
    const pick = (value, oldValue) => (value === undefined ? oldValue : value);
    const changes = {
      name: pick(req.body.name, user.name),
      email: pick(req.body.email, user.email)
    };
    const users = await User.find({});
    const check = validateProfile(changes, { user: user, users: users });

    if (!check.ok) return fail(res, 400, check.error);

    await User.updateOne({ id: user.id }, {
      $set: { name: changes.name.trim(), email: changes.email.trim().toLowerCase() }
    });

    const saved = await User.findOne({ id: user.id });

    res.json(publicUser(saved));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

module.exports = router;
