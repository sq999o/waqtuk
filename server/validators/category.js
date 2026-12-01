// validators/category.js - input checks for the catalog slice: categories, announcements and profile.
// Pure functions: they get the input and the records they need, never touch the database,
// and return { ok: true } or { ok: false, error: "exact message" }.
// The texts are the same as the Phase 4 front end, so the pages show res.error unchanged. Owner: Dev 2.
const { isBlank, isEmail } = require("../shared/rules");

const messages = {
  // Categories (src/utils/validators/category.js in Phase 4)
  categoryNameRequired: "Category name is required.",
  categoryDuplicate: "A category with this name already exists.",
  categoryDefaultDuplicate: "A default category with this name already exists.",
  categoryInvalidReassign: "Choose another category to reassign to.",
  categoryInvalidActive: "Active must be true or false.",
  // A goal cannot move to a category that already has a goal in the same week (Phase 4 goal text)
  goalDuplicate: "A goal for this category and week already exists.",

  // Announcements
  announcementTitleRequired: "Title is required.",
  announcementMessageRequired: "Message is required.",
  announcementInvalidAudience: "Invalid audience: choose Students, Mentors or All users.",
  // Unpublishing an announcement that is not published (Phase 4 unpublishAnnouncement)
  announcementUnavailable: "Announcement unavailable: it was removed or changed.",

  // Profile (Phase 4 updateProfile: students and mentors see different texts)
  profileRequired: "Name and email are required.",
  profileNameRequired: "Name is required.",
  profileInvalidEmail: "Enter a valid email address.",
  profileEmailUsed: "This email is already used by another account.",
  profileDuplicateEmail: "Duplicate email: another account uses this email."
};

const AUDIENCES = ["students", "mentors", "all"];

function fail(error) {
  return { ok: false, error: error };
}

function sameName(a, b) {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

// "This category is still used by 4 activities and 1 goal. Reassign them to continue."
function categoryInUseMessage(activityCount, goalCount) {
  const parts = [];

  if (activityCount > 0) parts.push(activityCount === 1 ? "1 activity" : activityCount + " activities");
  if (goalCount > 0) parts.push(goalCount === 1 ? "1 goal" : goalCount + " goals");

  return "This category is still used by " + parts.join(" and ") + ". Reassign them to continue.";
}

// ownerId null = a default category (administrator), otherwise a student's own category.
// context = { categories, ownerId, exceptId }   exceptId = the category being renamed
function validateCategoryName(name, context) {
  if (typeof name !== "string" || isBlank(name)) return fail(messages.categoryNameRequired);

  const others = context.categories.filter(c => c.id !== context.exceptId && sameName(c.name, name));

  if (context.ownerId === null) {
    if (others.some(c => c.type === "default")) return fail(messages.categoryDefaultDuplicate);
    return { ok: true };
  }

  if (others.some(c => c.type === "default" || c.ownerId === context.ownerId)) {
    return fail(messages.categoryDuplicate);
  }

  return { ok: true };
}

// Deleting a student's category.
// context = { categoryId, reassignTo, ownerId, categories, activities, goals }
//   activities and goals = the student's own records (all categories), categories = every category.
function validateCategoryDelete(context) {
  const used = r => r.categoryId === context.categoryId;
  const activityCount = context.activities.filter(used).length;
  const goalCount = context.goals.filter(used).length;

  if (activityCount === 0 && goalCount === 0) return { ok: true };

  if (isBlank(context.reassignTo)) return fail(categoryInUseMessage(activityCount, goalCount));

  // The target must be another active category that this student can use.
  const target = context.categories.find(c =>
    c.id === context.reassignTo &&
    c.id !== context.categoryId &&
    c.active &&
    (c.type === "default" || c.ownerId === context.ownerId)
  );

  if (!target) return fail(messages.categoryInvalidReassign);

  // Moving a goal must not create two goals for the same category and week.
  const movedGoals = context.goals.filter(used);
  const clash = movedGoals.some(g =>
    context.goals.some(other => other.categoryId === target.id && other.weekStart === g.weekStart)
  );

  if (clash) return fail(messages.goalDuplicate);

  return { ok: true };
}

function validateActive(active) {
  if (active !== true && active !== false) return fail(messages.categoryInvalidActive);
  return { ok: true };
}

// a = { title, body, audience }
function validateAnnouncement(a) {
  if (typeof a.title !== "string" || isBlank(a.title)) return fail(messages.announcementTitleRequired);
  if (typeof a.body !== "string" || isBlank(a.body)) return fail(messages.announcementMessageRequired);
  if (!AUDIENCES.includes(a.audience)) return fail(messages.announcementInvalidAudience);
  return { ok: true };
}

// changes = { name, email } after keeping the old value of a field that was not sent.
// context = { user, users }   user = the caller, users = every user
function validateProfile(changes, context) {
  const student = context.user.role === "student";
  const name = changes.name;
  const email = changes.email;

  if (typeof name !== "string" || isBlank(name)) {
    return fail(student ? messages.profileRequired : messages.profileNameRequired);
  }

  if (student && (typeof email !== "string" || isBlank(email))) return fail(messages.profileRequired);

  if (!isEmail(email)) return fail(messages.profileInvalidEmail);

  const wanted = email.trim().toLowerCase();
  const taken = context.users.some(u => u.id !== context.user.id && u.email.trim().toLowerCase() === wanted);

  if (taken) return fail(student ? messages.profileEmailUsed : messages.profileDuplicateEmail);

  return { ok: true };
}

module.exports = {
  messages,
  AUDIENCES,
  categoryInUseMessage,
  validateCategoryName,
  validateCategoryDelete,
  validateActive,
  validateAnnouncement,
  validateProfile
};
