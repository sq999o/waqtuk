// validators/account.js - input checks for the accounts slice: sign-in, registration, sharing
// requests and admin user management. Owner: Dev 4.
// Pure functions: they get the input and the records they need, never touch the database,
// and return { ok: true } or { ok: false, error: "exact message" }.
// The texts are copied from src/utils/validators/account.js (Phase 4), so the pages show
// res.error unchanged.
const { isBlank, isEmail } = require("../shared/rules");
const { startOfWeek } = require("../shared/time");

const messages = {
  // Sign-in and registration
  loginRequired: "Email and password are required.",
  invalidCredentials: "Invalid email or password.",
  suspended: "Your account is suspended. Contact an administrator.",
  registrationRequired: "Name and a valid email are required.",
  emailRegistered: "This email is already registered.",
  passwordShort: "Password must be at least 8 characters.",
  passwordMismatch: "Passwords do not match.",
  invalidRole: "Choose Student or Academic Mentor.",

  // Admin user management
  nameRequired: "Name is required.",
  invalidEmail: "Enter a valid email address.",
  duplicateEmail: "Duplicate email: another account uses this email.",
  reasonRequired: "Reason is required.",
  invalidStatus: "Choose Active or Suspended.",
  alreadySuspended: "Invalid status change: this account is already suspended.",
  alreadyActive: "Invalid status change: this account is already active.",
  notAllowed: "You do not have permission to perform this action.",

  // Sharing requests
  datesRequired: "Enter valid start and end dates.",
  invalidRange: "Invalid request: end date must be on or after the start date.",
  mentorUnavailable: "Choose an active academic mentor.",
  invalidSelection: "Choose valid information and goals to share.",
  invalidGoals: "Choose your own goals from the week of the start date.",
  emptySelection: "Choose information or at least one goal to share.",
  duplicate: "A pending or accepted request already exists for this mentor.",
  unavailable: "This request is no longer available. It was cancelled or replaced by the student."
};

function fail(error) {
  return { ok: false, error: error };
}

// Emails are compared without spaces and without case, as in Phase 4.
function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}


// ---------------------------------------------------------------------------------------------
// Sign-in and registration
// ---------------------------------------------------------------------------------------------

// Only the "both fields present" check. Whether they match a user is decided by the route,
// because a wrong email and a wrong password must give the same answer (401).
function validateLogin(body) {
  if (typeof body.email !== "string" || isBlank(body.email) ||
      typeof body.password !== "string" || body.password === "") {
    return fail(messages.loginRequired);
  }

  return { ok: true };
}

// context = { users }: every user, to find an email that is already registered.
function validateRegistration(body, context) {
  if (typeof body.name !== "string" || isBlank(body.name) ||
      typeof body.email !== "string" || !isEmail(body.email)) {
    return fail(messages.registrationRequired);
  }

  // Phase 4: a missing role means student. Nobody can register an administrator.
  const role = body.role === undefined ? "student" : body.role;

  if (!["student", "mentor"].includes(role)) {
    return fail(messages.invalidRole);
  }

  const email = normalizeEmail(body.email);

  if (context.users.some(u => normalizeEmail(u.email) === email)) {
    return fail(messages.emailRegistered);
  }

  if (typeof body.password !== "string" || body.password.length < 8) {
    return fail(messages.passwordShort);
  }

  if (body.password !== body.confirmPassword) {
    return fail(messages.passwordMismatch);
  }

  return { ok: true };
}

// ---------------------------------------------------------------------------------------------
// Sharing requests
// ---------------------------------------------------------------------------------------------

const SCOPES = ["summary", "reports"];
const OPEN_STATUSES = ["pending", "accepted"];

// A real calendar day written as YYYY-MM-DD (2026-02-30 is rejected).
function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(value + "T00:00:00Z");

  return !isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// The dates, the information and the goals of a request (used when it is sent and again when
// the mentor accepts it). context = { goals }: the student's goals.
function checkSelection(request, context) {
  if (!isDate(request.from) || !isDate(request.to)) {
    return fail(messages.datesRequired);
  }

  if (request.to < request.from) {
    return fail(messages.invalidRange);
  }

  if (!Array.isArray(request.scope) || request.scope.some(s => !SCOPES.includes(s)) ||
      !Array.isArray(request.goalIds)) {
    return fail(messages.invalidSelection);
  }

  // A shared goal must be one of the student's goals of the week that contains the start date.
  const week = startOfWeek(request.from);
  const goodGoal = id => context.goals.some(g => g.id === id && g.weekStart === week);

  if (request.goalIds.some(id => typeof id !== "string" || !goodGoal(id))) {
    return fail(messages.invalidGoals);
  }

  if (request.scope.length === 0 && request.goalIds.length === 0) {
    return fail(messages.emptySelection);
  }

  return { ok: true };
}

// A pending or accepted request of the same student and mentor, other than exceptId.
function hasOpenRequest(requests, studentId, mentorId, exceptId) {
  return requests.some(r =>
    r.id !== exceptId &&
    r.studentId === studentId &&
    r.mentorId === mentorId &&
    OPEN_STATUSES.includes(r.status)
  );
}

// context = { studentId, mentor, goals, requests }
//   mentor:   the user with body.mentorId, or null
//   goals:    the student's goals
//   requests: the student's requests
function validateSharingRequest(body, context) {
  const mentor = context.mentor;

  if (mentor === null || mentor.role !== "mentor" || mentor.status !== "active") {
    return fail(messages.mentorUnavailable);
  }

  const selection = checkSelection(body, context);

  if (!selection.ok) return selection;

  if (hasOpenRequest(context.requests, context.studentId, mentor.id)) {
    return fail(messages.duplicate);
  }

  return { ok: true };
}

// A status change of a request: it must still be in the status the button expects.
function validateTransition(request, expectedStatus) {
  if (request.status !== expectedStatus) {
    return fail(messages.unavailable);
  }

  return { ok: true };
}

// Accepting gives access, so the request is checked again against today's data, as in Phase 4:
// the student is still active, the shared goals still exist and no other open request exists.
// context = { student, goals, requests }
function validateAccept(request, context) {
  const transition = validateTransition(request, "pending");

  if (!transition.ok) return transition;

  const student = context.student;

  if (student === null || student.role !== "student" || student.status !== "active" ||
      !checkSelection(request, context).ok ||
      hasOpenRequest(context.requests, request.studentId, request.mentorId, request.id)) {
    return fail(messages.unavailable);
  }

  return { ok: true };
}

// ---------------------------------------------------------------------------------------------
// Admin user management
// ---------------------------------------------------------------------------------------------

// Optional filters of GET /api/admin/users, with the same values as the page's selects.
function validateUserFilters(query) {
  if (query.role !== undefined && !["all", "student", "mentor"].includes(query.role)) {
    return fail(messages.invalidRole);
  }

  if (query.status !== undefined && !["all", "active", "suspended"].includes(query.status)) {
    return fail(messages.invalidStatus);
  }

  return { ok: true };
}

// The admin edits only students and mentors, never an administrator.
function validateManageable(user) {
  if (!["student", "mentor"].includes(user.role)) {
    return fail(messages.notAllowed);
  }

  return { ok: true };
}

// changes = { name, email } (old values already filled in). context = { user, users }
function validateUserDetails(changes, context) {
  if (typeof changes.name !== "string" || isBlank(changes.name)) {
    return fail(messages.nameRequired);
  }

  if (typeof changes.email !== "string" || !isEmail(changes.email)) {
    return fail(messages.invalidEmail);
  }

  const email = normalizeEmail(changes.email);

  if (context.users.some(u => u.id !== context.user.id && normalizeEmail(u.email) === email)) {
    return fail(messages.duplicateEmail);
  }

  return { ok: true };
}

// Same order as Phase 4: a valid status, a real change, then the reason.
function validateStatusChange(user, status, reason) {
  if (!["active", "suspended"].includes(status)) {
    return fail(messages.invalidStatus);
  }

  if (user.status === status) {
    return fail(status === "suspended" ? messages.alreadySuspended : messages.alreadyActive);
  }

  if (typeof reason !== "string" || isBlank(reason)) {
    return fail(messages.reasonRequired);
  }

  return { ok: true };
}

module.exports = {
  messages,
  normalizeEmail,
  validateLogin,
  validateRegistration,
  validateSharingRequest,
  validateTransition,
  validateAccept,
  validateUserFilters,
  validateManageable,
  validateUserDetails,
  validateStatusChange
};
