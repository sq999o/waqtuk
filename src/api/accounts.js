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
