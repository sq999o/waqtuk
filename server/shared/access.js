// shared/access.js  (FROZEN) - the mentor access rule (section 4.2 of the Phase 4 agreements).
// A mentor can read a student's activities and goals only through an ACCEPTED request,
// only inside its from and to dates, and only the goals listed in its goalIds.
const SharingRequest = require("../models/SharingRequest");
const { dayOf } = require("./time");

// The accepted request with this id that belongs to this mentor, or null.
async function getAcceptedRequest(requestId, mentorId) {
  return await SharingRequest.findOne({ id: requestId, mentorId: mentorId, status: "accepted" });
}

// The accepted request of this mentor that shares this goal, or null.
async function findRequestForGoal(mentorId, goalId) {
  const requests = await SharingRequest.find({ mentorId: mentorId, status: "accepted" });

  return requests.find(r => r.goalIds.includes(goalId)) || null;
}

// Only the activities of the request's student that start inside from..to.
function limitActivities(request, activities) {
  return activities.filter(a =>
    a.studentId === request.studentId &&
    dayOf(a.start) >= request.from &&
    dayOf(a.start) <= request.to
  );
}

// Only the goals listed in goalIds.
function limitGoals(request, goals) {
  return goals.filter(g => g.studentId === request.studentId && request.goalIds.includes(g.id));
}

module.exports = { getAcceptedRequest, findRequestForGoal, limitActivities, limitGoals };
