
const { isFuture } = require('../shared/time');
const { isBlank } = require('../shared/rules');

// 'YYYY-MM-DDTHH:mm', for example '2026-11-07T09:30'
const dateTimePattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

// 'YYYY-MM-DD', for example '2026-11-07'
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

// True only for a real date: '2026-02-31' is rejected (JavaScript would turn it into 3 March).
function isRealDate(text) {
  if (!datePattern.test(text)) {
    return false;
  }

  const date = new Date(text + 'T00:00:00Z');

  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
}

// True only for a real date and time, in the exact form 'YYYY-MM-DDTHH:mm'.
function isRealDateTime(text) {
  if (!dateTimePattern.test(text)) {
    return false;
  }

  const date = new Date(text + ':00Z');

  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 16) === text;
}

const messages = {
  activityDatesInvalid: 'Enter valid start and end dates.',
  activityRequired: 'Category, start and end date and time are required.',
  activityFuture: 'Activities cannot be in the future.',
  activityEndBeforeStart: 'End must be later than start.',
  activityOverlap: 'This time overlaps an existing activity',
  periodInvalid: 'Choose a valid period.',
  offsetInvalid: 'Offset must be 0 or a negative whole number.'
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
  if (!isRealDateTime(a.start) || !isRealDateTime(a.end)) {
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

// Checks the optional or required query dates "from" and "to" ('YYYY-MM-DD').
// required = true: both must be present (used later by reports and usage).
function validateDates(from, to, required) {
  const values = [from, to];

  for (const value of values) {
    if (isBlank(value)) {
      if (required) {
        return { ok: false, error: messages.activityDatesInvalid };
      }
      continue;
    }

    if (!isRealDate(value)) {
      return { ok: false, error: messages.activityDatesInvalid };
    }
  }

  return { ok: true };
}

function validatePeriod(period, offset) {

  if (period !== 'day' && period !== 'week' && period !== 'month') {
    return { ok: false, error: messages.periodInvalid };
  }

  const numberOffset = Number(offset);

  if (
    offset === '' ||
    offset === null ||
    offset === undefined ||
    !Number.isInteger(numberOffset) ||
    numberOffset > 0
  ) {
    return { ok: false, error: messages.offsetInvalid };
  }

  return { ok: true };
}

module.exports = { validateActivity, validateDates, validatePeriod, messages };