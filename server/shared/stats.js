// shared/stats.js  (FROZEN) - totals and percentages, the same rules as utils/stats.js.
const { dayOf, durationMinutes } = require("./time");

// { 'cat-study': 360, ... } counted on the day each activity starts
function sumByCategory(activities, from, to) {
  const totals = {};

  for (const a of activities) {
    const day = dayOf(a.start);

    if (day < from || day > to) continue;

    totals[a.categoryId] = (totals[a.categoryId] || 0) + durationMinutes(a.start, a.end);
  }

  return totals;
}

function totalMinutes(activities, from, to) {
  const totals = sumByCategory(activities, from, to);

  return Object.values(totals).reduce((sum, v) => sum + v, 0);
}

// Whole numbers that add up to 100 (largest remainder method, a tie goes to the earlier item)
function percentages(values) {
  const total = values.reduce((sum, v) => sum + v, 0);

  if (total === 0) return values.map(() => 0);

  const exact = values.map(v => (v * 100) / total);
  const result = exact.map(Math.floor);
  const left = 100 - result.reduce((sum, v) => sum + v, 0);

  const order = exact
    .map((x, i) => ({ i: i, rem: x - Math.floor(x) }))
    .sort((a, b) => b.rem - a.rem || a.i - b.i);

  for (let k = 0; k < left; k++) {
    result[order[k].i]++;
  }

  return result;
}

// The category with the largest total; a tie goes to the first one in category order.
function topCategoryId(totals, categories) {
  let best = null;
  let bestValue = 0;

  for (const c of categories) {
    const value = totals[c.id] || 0;

    if (value > bestValue) {
      best = c.id;
      bestValue = value;
    }
  }

  return best;
}

// diffMinutes = current - previous; percent is a whole number (0 when there is no previous time)
function compare(current, previous) {
  const diffMinutes = current - previous;
  const percent = previous === 0 ? 0 : Math.round((diffMinutes * 100) / previous);

  return { diffMinutes: diffMinutes, percent: percent };
}

module.exports = { sumByCategory, totalMinutes, percentages, topCategoryId, compare };
