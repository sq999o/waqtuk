// src/api/accounts.js - the pages of Dev 4 call the accounts slice only through these functions.
// Each one returns { ok: true, data } or { ok: false, status, error } (the kit's src/api/http.js).
import { apiGet, apiPost, apiPut } from "./http";

// ---------------------------------------------------------------------------------------------
// Sign-in (public: no user id)
// ---------------------------------------------------------------------------------------------

export function login(email, password) {
  return apiPost("/auth/login", null, { email: email, password: password });
}

export function register(account) {
  return apiPost("/auth/register", null, account);
}

// Is this saved id still a signed-in, active user? The kit's lookup answers 401 for an unknown
// id and 403 for a suspended one, so it checks the session without another slice's route.
// Success: { ok: true, data: { id, role } }.
export async function checkSession(userId) {
  const res = await apiGet("/lookups/users", userId);

  if (!res.ok) return res;

  const me = res.data.find(user => user.id === userId);

  if (!me) return { ok: false, status: 401, error: "Sign in required." };

  return { ok: true, data: { id: me.id, role: me.role } };
}

// ---------------------------------------------------------------------------------------------
// Student sharing
// ---------------------------------------------------------------------------------------------

export function listMyRequests(userId) {
  return apiGet("/sharing", userId);
}

export function sendRequest(userId, request) {
  return apiPost("/sharing", userId, request);
}

export function cancelRequest(userId, id) {
  return apiPut("/sharing/" + encodeURIComponent(id) + "/cancel", userId);
}

export function revokeAccess(userId, id) {
  return apiPut("/sharing/" + encodeURIComponent(id) + "/revoke", userId);
}

// ---------------------------------------------------------------------------------------------
// Read-only data the sharing form needs from other slices
// ---------------------------------------------------------------------------------------------

// Public names and roles of every user (kit lookup): the mentor choices and names.
export function listUsers(userId) {
  return apiGet("/lookups/users", userId);
}

// Category names for the goal labels (kit lookup).
export function listCategories(userId) {
  return apiGet("/lookups/categories", userId);
}

// The student's goals of one week. The kit has no goal lookup, so this reads the agreed
// GET /api/goals URL of the contract (section 4.3) directly through the kit's helper, without
// importing Dev 3's file. Success: { ok: true, data: [goal, ...] }.
export async function listWeekGoals(userId, weekStart) {
  const res = await apiGet("/goals?weekStart=" + encodeURIComponent(weekStart), userId);

  return res.ok ? { ok: true, data: res.data.goals } : res;
}

// ---------------------------------------------------------------------------------------------
// Mentor requests
// ---------------------------------------------------------------------------------------------

// Every request addressed to the mentor, each with student: { id, mentorName } and the goals of
// a pending or accepted request. The accepted ones are the mentor's shared students.
export function listMentorRequests(userId) {
  return apiGet("/mentor/requests", userId);
}

export function acceptRequest(userId, id) {
  return apiPut("/mentor/requests/" + encodeURIComponent(id) + "/accept", userId);
}

export function declineRequest(userId, id) {
  return apiPut("/mentor/requests/" + encodeURIComponent(id) + "/decline", userId);
}

export function endSharing(userId, id) {
  return apiPut("/mentor/requests/" + encodeURIComponent(id) + "/end", userId);
}

// Published announcements for mentors, newest first. Mentor home only reads them: like the goals
// above, this uses the agreed GET /api/announcements URL (contract section 4.2) through the kit's
// helper, without importing Dev 2's file.
export function listAnnouncements(userId) {
  return apiGet("/announcements", userId);
}

// ---------------------------------------------------------------------------------------------
// Admin user management
// ---------------------------------------------------------------------------------------------

// filters = { search, role, status }; "all" or empty values are left out.
export function listUsersForAdmin(userId, filters) {
  const query = Object.entries(filters || {})
    .filter(([, value]) => value && value !== "all")
    .map(([key, value]) => key + "=" + encodeURIComponent(value))
    .join("&");

  return apiGet("/admin/users" + (query ? "?" + query : ""), userId);
}

export function updateUser(userId, id, changes) {
  return apiPut("/admin/users/" + encodeURIComponent(id), userId, changes);
}

export function setUserStatus(userId, id, status, reason) {
  return apiPut("/admin/users/" + encodeURIComponent(id) + "/status", userId, { status: status, reason: reason });
}
