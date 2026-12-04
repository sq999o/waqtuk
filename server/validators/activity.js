
// server/validators/activity.js
// Checks an activity before it is saved. Owner: Dev 1.
// A pure function: it does NOT touch the database.
// It returns { ok: true } or { ok: false, error: 'exact message' }.

const { isFuture } = require('../shared/time');
const { isBlank } = require('../shared/rules');

// 'YYYY-MM-DDTHH:mm', for example '2026-11-07T09:30'
const dateTimePattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

const messages = {
  activityRequired: 'Category, start and end date and time are required.',
  activityFuture: 'Activities cannot be in the future.',
  activityEndBeforeStart: 'End must be later than start.',
  activityOverlap: 'This time overlaps an existing activity'
};

function validateActivity(a, context) {

  if (
    isBlank(a.categoryId) ||
    isBlank(a.start) ||
    isBlank(a.end)
  ) {
    return { ok: false, error: messages.activityRequired };
  }

  // The server checks the format itself, even when the form already did.
  if (!dateTimePattern.test(a.start) || !dateTimePattern.test(a.end)) {
    return { ok: false, error: messages.activityRequired };
  }

  const startDate = new Date(a.start);
  const endDate = new Date(a.end);

  const validCategory = context.categories.some(
    c => c.id === a.categoryId
  );

  if (
    Number.isNaN(startDate.getTime()) ||
    Number.isNaN(endDate.getTime()) ||
    !validCategory
  ) {
    return { ok: false, error: messages.activityRequired };
  }

  if (endDate <= startDate) {
    return { ok: false, error: messages.activityEndBeforeStart };
  }

  for (const other of context.activities) {
    if (a.start < other.end && a.end > other.start) {

      const d = new Date(other.start);
      const date = d.toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC'
      });

      const startTime = other.start.slice(11, 16);
      const endTime = other.end.slice(11, 16);

      return {
        ok: false,
        error: `${messages.activityOverlap} (${date}, ${startTime}–${endTime}).`
      };
    }
  }

  if (isFuture(a.start)) {
    return { ok: false, error: messages.activityFuture };
  }

  return { ok: true };
}

module.exports = { validateActivity, messages };