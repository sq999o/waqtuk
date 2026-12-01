// shared/time.js  (FROZEN) - date helpers, the same rules as utils/time.js in the front end.
// Dates are 'YYYY-MM-DD', date and time are 'YYYY-MM-DDTHH:mm', durations are whole minutes.
// Weeks run Monday to Sunday. An activity belongs fully to the day it starts.
const TODAY = "2026-11-07";

function toDate(date) {
  return new Date(date + "T00:00:00Z");
}

function dayOf(dateTime) {
  return dateTime.slice(0, 10);
}

function addDays(date, n) {
  const d = toDate(date);

  d.setUTCDate(d.getUTCDate() + n);

  return d.toISOString().slice(0, 10);
}

function startOfWeek(date) {
  const day = toDate(date).getUTCDay();   // 0 = Sunday ... 6 = Saturday
  const back = (day + 6) % 7;             // days since Monday

  return addDays(date, -back);
}

function endOfWeek(date) {
  return addDays(startOfWeek(date), 6);
}

function durationMinutes(start, end) {
  return (new Date(end + ":00Z") - new Date(start + ":00Z")) / 60000;
}

function isFuture(dateTime) {
  return dayOf(dateTime) > TODAY;
}

function daysInRange(from, to) {
  return Math.round((toDate(to) - toDate(from)) / 86400000) + 1;
}

function firstOfMonth(date, monthOffset) {
  const d = toDate(date.slice(0, 8) + "01");

  d.setUTCMonth(d.getUTCMonth() + monthOffset);

  return d.toISOString().slice(0, 10);
}

function lastOfMonth(date) {
  return addDays(firstOfMonth(date, 1), -1);
}

// period: 'day' | 'week' | 'month'. offset 0 = current, -1 = previous.
// month with offset 0 runs from the first day of the month to TODAY.
function getPeriodRange(period, offset = 0) {
  if (period === "day") {
    const d = addDays(TODAY, offset);

    return { from: d, to: d };
  }

  if (period === "week") {
    const from = addDays(startOfWeek(TODAY), 7 * offset);

    return { from: from, to: addDays(from, 6) };
  }

  const from = firstOfMonth(TODAY, offset);

  return { from: from, to: offset === 0 ? TODAY : lastOfMonth(from) };
}

// The range to compare with: day -> the day before, week -> the week before,
// month -> the same number of days of the month before.
function getPreviousRange(period, offset = 0) {
  if (period === "day" || period === "week") {
    return getPeriodRange(period, offset - 1);
  }

  const current = getPeriodRange("month", offset);
  const from = firstOfMonth(current.from, -1);
  const length = daysInRange(current.from, current.to);
  const last = lastOfMonth(from);
  const to = addDays(from, length - 1);

  return { from: from, to: to > last ? last : to };
}

module.exports = {
  TODAY, dayOf, addDays, startOfWeek, endOfWeek, durationMinutes,
  isFuture, daysInRange, getPeriodRange, getPreviousRange
};
