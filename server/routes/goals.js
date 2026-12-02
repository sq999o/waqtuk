const express = require("express");
const Goal = require("../models/Goal");
const Activity = require("../models/Activity");
const currentUser = require("../middleware/currentUser");
const requireRole = require("../middleware/requireRole");
const { clean } = require("../shared/clean");
const { fail, failFromException } = require("../shared/http");
const { TODAY, startOfWeek, addDays } = require("../shared/time");
const { sumByCategory } = require("../shared/stats");
const { goalProgress, goalSummary } = require("../shared/goals");
const { messages } = require("../validators/goal");

const router = express.Router();

router.get("/goals", currentUser, requireRole("student"), async function (req, res) {
  try {
    const weekStart = req.query.weekStart === undefined
      ? startOfWeek(TODAY)
      : req.query.weekStart;

    if (
      typeof weekStart !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(weekStart)
    ) {
      return fail(res, 400, messages.goalWeekStart);
    }

    const date = new Date(weekStart + "T00:00:00Z");

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== weekStart
    ) {
      return fail(res, 400, messages.goalWeekStart);
    }

    const goals = await Goal.find({
      studentId: req.user.id,
      weekStart: weekStart
    });

    const activities = await Activity.find({ studentId: req.user.id });
    const totals = sumByCategory(activities, weekStart, addDays(weekStart, 6));

    const goalsWithProgress = goals.map(goal => ({
      ...clean(goal),
      progress: goalProgress(goal, totals[goal.categoryId] || 0)
    }));

    res.json({
      goals: goalsWithProgress,
      summary: goalSummary(goals, totals)
    });
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

module.exports = router;