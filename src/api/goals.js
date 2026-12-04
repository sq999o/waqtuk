import { apiGet, apiPost, apiPut, apiDelete } from "./http";

export function listGoals(userId, weekStart) {
  let path = "/goals";

  if (weekStart) {
    path += "?weekStart=" + encodeURIComponent(weekStart);
  }

  return apiGet(path, userId);
}

export function createGoal(userId, goal) {
  return apiPost("/goals", userId, goal);
}

export function updateGoal(userId, id, changes) {
  return apiPut("/goals/" + encodeURIComponent(id), userId, changes);
}

export function deleteGoal(userId, id) {
  return apiDelete("/goals/" + encodeURIComponent(id), userId);
}

export function listFeedback(userId) {
  return apiGet("/feedback", userId);
}

export function reportFeedback(userId, feedbackId, report) {
  return apiPost("/feedback/" + encodeURIComponent(feedbackId) + "/report", userId, report);
}

export function getSharedStudent(userId, requestId, from, to) {
  let path = "/mentor/shared/" + encodeURIComponent(requestId);
  const query = [];

  if (from) {
    query.push("from=" + encodeURIComponent(from));
  }

  if (to) {
    query.push("to=" + encodeURIComponent(to));
  }

  if (query.length > 0) {
    path += "?" + query.join("&");
  }

  return apiGet(path, userId);
}

export function getMentorGoal(userId, goalId) {
  return apiGet("/mentor/goals/" + encodeURIComponent(goalId), userId);
}

export function addMentorFeedback(userId, goalId, feedback) {
  return apiPost("/mentor/goals/" + encodeURIComponent(goalId) + "/feedback", userId, feedback);
}

export function listReports(userId, status) {
  let path = "/admin/reports";

  if (status) {
    path += "?status=" + encodeURIComponent(status);
  }

  return apiGet(path, userId);
}

export function decideReport(userId, reportId, decision) {
  return apiPut("/admin/reports/" + encodeURIComponent(reportId), userId, decision);
}

export function listCategories(userId) {
  return apiGet("/lookups/categories", userId);
}

export function listUsers(userId) {
  return apiGet("/lookups/users", userId);
}

export function listSharedStudents(userId) {
  return apiGet("/lookups/shared-students", userId);
}