const express = require("express");
const Goal = require("../models/Goal");
const Activity = require("../models/Activity");
const Category = require("../models/Category");
const { makeId } = require("../shared/ids");
const currentUser = require("../middleware/currentUser");
const requireRole = require("../middleware/requireRole");
const { clean } = require("../shared/clean");
const { fail, failFromException } = require("../shared/http");
const { TODAY, startOfWeek, addDays } = require("../shared/time");
const { sumByCategory } = require("../shared/stats");
const { goalProgress, goalSummary } = require("../shared/goals");
const { validateGoal, messages } = require("../validators/goal");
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


router.post("/goals", currentUser, requireRole("student"), async function (req, res) {
  try {
    const body = req.body;
    const goals = await Goal.find({ studentId: req.user.id });
    const categories = await Category.find({
      $or: [{ type: "default" }, { ownerId: req.user.id }]
    });

    const check = validateGoal(body, { goals: goals, categories: categories });

    if (!check.ok) {
      return fail(res, 400, check.error);
    }

    const goal = await Goal.create({
      id: makeId("g"),
      studentId: req.user.id,
      categoryId: body.categoryId,
      weekStart: body.weekStart,
      targetMinutes: body.targetMinutes,
      direction: body.direction
    });

    res.status(201).json(clean(goal));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});



router.put("/goals/:id", currentUser, requireRole("student"), async function (req, res) {
  try {
    const filter = { id: req.params.id, studentId: req.user.id };
    const goal = await Goal.findOne(filter);

    if (goal === null) {
      return fail(res, 404, "Not found.");
    }

    const body = req.body;
    const merged = {
      categoryId: body.categoryId === undefined ? goal.categoryId : body.categoryId,
      weekStart: body.weekStart === undefined ? goal.weekStart : body.weekStart,
      targetMinutes: body.targetMinutes === undefined ? goal.targetMinutes : body.targetMinutes,
      direction: body.direction === undefined ? goal.direction : body.direction
    };

    const goals = await Goal.find({ studentId: req.user.id });
    const others = goals.filter(other => other.id !== goal.id);
    const categories = await Category.find({
      $or: [{ type: "default" }, { ownerId: req.user.id }]
    });

    const check = validateGoal(merged, { goals: others, categories: categories });

    if (!check.ok) {
      return fail(res, 400, check.error);
    }

    await Goal.updateOne(filter, { $set: merged });
    const saved = await Goal.findOne(filter);

    if (saved === null) {
      return fail(res, 404, "Not found.");
    }

    res.json(clean(saved));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

router.delete("/goals/:id", currentUser, requireRole("student"), async function (req, res) {
  try {
    const result = await Goal.deleteOne({
      id: req.params.id,
      studentId: req.user.id
    });

    if (result.deletedCount === 0) {
      return fail(res, 404, "Not found.");
    }

    res.sendStatus(204);
  }
  catch (ex) {
    failFromException(res, ex);
  }
});


module.exports = router;