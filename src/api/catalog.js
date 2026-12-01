// src/api/catalog.js - the pages' calls to the catalog API (categories, announcements, profile). Owner: Dev 2.
// Every function returns { ok: true, data } or { ok: false, status, error } (see http.js, the only file
// that calls fetch). The pages show `error` exactly as the server sends it.
import { apiGet, apiPost, apiPut, apiDelete } from './http';

// Student categories
export function listCategories(userId) {
  return apiGet('/categories', userId);
}

export function addCategory(userId, name) {
  return apiPost('/categories', userId, { name });
}

export function renameCategory(userId, id, name) {
  return apiPut('/categories/' + id, userId, { name });
}

export function categoryUsage(userId, id) {
  return apiGet('/categories/' + id + '/usage', userId);
}

// reassignTo is needed only when activities or goals still use the category.
export function deleteCategory(userId, id, reassignTo) {
  const query = reassignTo ? '?reassignTo=' + encodeURIComponent(reassignTo) : '';
  return apiDelete('/categories/' + id + query, userId);
}

// Default categories (administrator)
export function listDefaultCategories(userId) {
  return apiGet('/admin/categories', userId);
}

export function addDefaultCategory(userId, name) {
  return apiPost('/admin/categories', userId, { name });
}

export function renameDefaultCategory(userId, id, name) {
  return apiPut('/admin/categories/' + id, userId, { name });
}

export function setCategoryActive(userId, id, active) {
  return apiPut('/admin/categories/' + id + '/active', userId, { active });
}

// Announcements
export function listAnnouncements(userId) {
  return apiGet('/announcements', userId);
}

export function listAllAnnouncements(userId) {
  return apiGet('/admin/announcements', userId);
}

export function createAnnouncement(userId, announcement) {
  return apiPost('/admin/announcements', userId, announcement);
}

export function updateAnnouncement(userId, id, changes) {
  return apiPut('/admin/announcements/' + id, userId, changes);
}

export function publishAnnouncement(userId, id) {
  return apiPut('/admin/announcements/' + id + '/publish', userId);
}

export function unpublishAnnouncement(userId, id) {
  return apiPut('/admin/announcements/' + id + '/unpublish', userId);
}

// Profile of the signed-in user
export function getMe(userId) {
  return apiGet('/me', userId);
}

export function updateMe(userId, changes) {
  return apiPut('/me', userId, changes);
}
