// src/api/activity.js - the pages' calls to the activity API (activities, dashboard, reports, usage). Owner: Dev 1.
// Every function returns { ok: true, data } or { ok: false, status, error } (see http.js, the only file
// that calls fetch). The pages show `error` exactly as the server sends it.
import { apiGet, apiPost, apiPut, apiDelete } from './http';

// Activities of the signed-in student, newest first. from and to are optional ('YYYY-MM-DD').
export function listActivities(userId, from, to) {
  const query = [];

  if (from) query.push('from=' + encodeURIComponent(from));
  if (to) query.push('to=' + encodeURIComponent(to));

  return apiGet('/activities' + (query.length ? '?' + query.join('&') : ''), userId);
}

export function getActivity(userId, id) {
  return apiGet('/activities/' + id, userId);
}

// activity: { categoryId, start, end, notes }
export function createActivity(userId, activity) {
  return apiPost('/activities', userId, activity);
}

// changes: any of categoryId, start, end, notes
export function updateActivity(userId, id, changes) {
  return apiPut('/activities/' + id, userId, changes);
}

export function deleteActivity(userId, id) {
  return apiDelete('/activities/' + id, userId);
}

// period: 'day', 'week' or 'month'. offset: 0 is the current period, -1 the one before it.
export function getDashboard(userId, period, offset) {
  return apiGet('/dashboard?period=' + period + '&offset=' + offset, userId);
}

// from and to: 'YYYY-MM-DD', both required.
export function getReport(userId, from, to) {
  return apiGet('/reports?from=' + encodeURIComponent(from) + '&to=' + encodeURIComponent(to), userId);
}

// Administrator only. from and to: 'YYYY-MM-DD', both required.
export function getUsage(userId, from, to) {
  return apiGet('/admin/usage?from=' + encodeURIComponent(from) + '&to=' + encodeURIComponent(to), userId);
}

// Read-only lists that the activity pages need from the kit (not from another developer's slice).
// Every default category plus the student's own, each with `active`.
export function listCategoryLookups(userId) {
  return apiGet('/lookups/categories', userId);
}

// Public fields of every user: id, name, mentorName, role.
export function listUserLookups(userId) {
  return apiGet('/lookups/users', userId);
}
