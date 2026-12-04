// test/shared.test.js - checks the pure helpers in shared/ (no database needed).  Run: npm test
const assert = require("assert");
const t = require("../shared/time");
const s = require("../shared/stats");
const g = require("../shared/goals");
const r = require("../shared/rules");

// time
assert.strictEqual(t.startOfWeek("2026-11-07"), "2026-11-02");   // Saturday -> Monday
assert.strictEqual(t.startOfWeek("2026-11-02"), "2026-11-02");   // Monday stays
assert.strictEqual(t.startOfWeek("2026-11-08"), "2026-11-02");   // Sunday -> Monday before
assert.strictEqual(t.endOfWeek("2026-11-07"), "2026-11-08");
assert.strictEqual(t.durationMinutes("2026-11-07T09:00", "2026-11-07T10:30"), 90);
assert.strictEqual(t.isFuture("2026-11-08T09:00"), true);
assert.strictEqual(t.isFuture("2026-11-07T23:00"), false);
assert.deepStrictEqual(t.getPeriodRange("day"), { from: "2026-11-07", to: "2026-11-07" });
assert.deepStrictEqual(t.getPeriodRange("week"), { from: "2026-11-02", to: "2026-11-08" });
assert.deepStrictEqual(t.getPeriodRange("week", -1), { from: "2026-10-26", to: "2026-11-01" });
assert.deepStrictEqual(t.getPeriodRange("month"), { from: "2026-11-01", to: "2026-11-07" });
assert.deepStrictEqual(t.getPeriodRange("month", -1), { from: "2026-10-01", to: "2026-10-31" });
assert.deepStrictEqual(t.getPreviousRange("month"), { from: "2026-10-01", to: "2026-10-07" });
assert.deepStrictEqual(t.getPreviousRange("day"), { from: "2026-11-06", to: "2026-11-06" });

// stats
assert.deepStrictEqual(s.percentages([1, 1, 1]), [34, 33, 33]);
assert.deepStrictEqual(s.percentages([0, 0]), [0, 0]);
assert.strictEqual(s.percentages([50, 30, 20]).reduce((a, b) => a + b, 0), 100);
assert.deepStrictEqual(s.compare(120, 100), { diffMinutes: 20, percent: 20 });
assert.deepStrictEqual(s.compare(50, 0), { diffMinutes: 50, percent: 0 });

const acts = [
  { categoryId: "c1", start: "2026-11-02T09:00", end: "2026-11-02T10:00" },
  { categoryId: "c1", start: "2026-11-03T09:00", end: "2026-11-03T09:30" },
  { categoryId: "c2", start: "2026-11-09T09:00", end: "2026-11-09T10:00" }
];
assert.deepStrictEqual(s.sumByCategory(acts, "2026-11-02", "2026-11-08"), { c1: 90 });
assert.strictEqual(s.topCategoryId({ c1: 90, c2: 90 }, [{ id: "c1" }, { id: "c2" }]), "c1");

// goals
const atLeast = { targetMinutes: 600, direction: "atLeast", weekStart: "2026-11-02" };
assert.strictEqual(g.goalProgress(atLeast, 600).status, "reached");
assert.strictEqual(g.goalProgress(atLeast, 100).status, "inProgress");           // week not over (ends 11-08)
assert.strictEqual(g.goalProgress({ ...atLeast, weekStart: "2026-10-26" }, 100).status, "missed");
const atMost = { targetMinutes: 300, direction: "atMost", weekStart: "2026-11-02" };
assert.strictEqual(g.goalProgress(atMost, 300).status, "withinLimit");
assert.strictEqual(g.goalProgress(atMost, 301).status, "exceeded");
assert.strictEqual(g.goalProgress(atLeast, 150).percent, 25);
assert.deepStrictEqual(g.goalSummary([atLeast, atMost], { }), { onTrack: 2, total: 2 });

// rules
assert.strictEqual(r.isBlank("  "), true);
assert.strictEqual(r.isEmail("a@b.co"), true);
assert.strictEqual(r.isEmail("a@b"), false);

console.log("All shared helper checks passed.");
