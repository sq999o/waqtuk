// src/api/http.js  (FROZEN) - the only place that calls fetch.
// Every developer's own api file (src/api/<slice>.js) uses these functions.
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

// Result: { ok: true, data } or { ok: false, status, error }. The page shows `error` as it is.
export async function apiRequest(method, path, userId, body) {
  const options = { method: method, headers: {} };

  if (userId) options.headers["X-User-Id"] = userId;

  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(API_URL + path, options);
    const data = response.status === 204 ? null : await response.json();

    if (response.ok) {
      return { ok: true, data: data };
    }

    return { ok: false, status: response.status, error: (data && data.error) || "Something went wrong." };
  }
  catch (ex) {
    return { ok: false, status: 0, error: "Cannot reach the server." };
  }
}

export function apiGet(path, userId) {
  return apiRequest("GET", path, userId);
}

export function apiPost(path, userId, body) {
  return apiRequest("POST", path, userId, body);
}

export function apiPut(path, userId, body) {
  return apiRequest("PUT", path, userId, body);
}

export function apiDelete(path, userId) {
  return apiRequest("DELETE", path, userId);
}
