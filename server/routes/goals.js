const express = require("express");
const Goal = require("../models/Goal");
const Activity = require("../models/Activity");
const Category = require("../models/Category");
const { makeId } = require("../shared/ids");
const currentUser = require("../middleware/currentUser");
const requireRole = require("../middleware/requireRole");
const { clean, cleanAll } = require("../shared/clean");
const { fail, failFromException } = require("../shared/http");
const { TODAY, startOfWeek, addDays, dayOf } = require("../shared/time");
const { sumByCategory } = require("../shared/stats");
const { goalProgress, goalSummary } = require("../shared/goals");
const {
  validateGoal,
  validateFeedback,
  validateReport,
  validateDecision,
  validateSharedRange,
  messages
} = require("../validators/goal");
const router = express.Router();
const Feedback = require("../models/Feedback");
const ContentReport = require("../models/ContentReport");
const SharingRequest = require("../models/SharingRequest");
const User = require("../models/User");
const {
  getAcceptedRequest,
  findRequestForGoal,
  limitActivities,
  limitGoals
} = require("../shared/access");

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


router.get("/feedback", currentUser, requireRole("student"), async function (req, res) {
  try {
    const goals = await Goal.find({ studentId: req.user.id });
    const ids = goals.map(goal => goal.id);

    const feedback = await Feedback.find({
      goalId: { $in: ids },
      removed: false
    }).sort({ date: -1 });

    const result = feedback.map(item => {
      const goal = goals.find(goal => goal.id === item.goalId);

      return {
        ...clean(item),
        goal: clean(goal)
      };
    });

    res.json(result);
  }
  catch (ex) {
    failFromException(res, ex);
  }
});


router.post("/feedback/:id/report", currentUser, requireRole("student"), async function (req, res) {
  try {
    const feedback = await Feedback.findOne({
      id: req.params.id,
      removed: false
    });

    if (feedback === null) {
      return fail(res, 404, "Not found.");
    }

    const goal = await Goal.findOne({
      id: feedback.goalId,
      studentId: req.user.id
    });

    if (goal === null) {
      return fail(res, 404, "Not found.");
    }

    const check = validateReport(req.body, feedback);

    if (!check.ok) {
      return fail(res, 400, check.error);
    }

    const report = await ContentReport.create({
      id: makeId("cr"),
      feedbackId: feedback.id,
      reporterId: req.user.id,
      reason: String(req.body.reason).trim(),
      details: req.body.details === undefined || req.body.details === null
        ? ""
        : String(req.body.details),
      status: "pending",
      date: TODAY
    });

    await Feedback.updateOne(
      { id: feedback.id },
      { $set: { reported: true } }
    );

    res.status(201).json(clean(report));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});


router.get("/mentor/shared/:requestId", currentUser, requireRole("mentor"), async function (req, res) {
  try {
    const existing = await SharingRequest.findOne({
      id: req.params.requestId
    });

    if (existing === null) {
      return fail(res, 404, "Not found.");
    }

    const request = await getAcceptedRequest(
      req.params.requestId,
      req.user.id
    );

    if (request === null) {
      return fail(
        res,
        403,
        "Access unavailable: sharing was ended or revoked by the student."
      );
    }

    const check = validateSharedRange(req.query, request);

    if (!check.ok) {
      return fail(res, 400, check.error);
    }

    const from = req.query.from === undefined
      ? request.from
      : req.query.from;

    const to = req.query.to === undefined
      ? request.to
      : req.query.to;

    const activities = await Activity.find({
      studentId: request.studentId
    }).sort({ start: -1 });

    const sharedActivities = limitActivities(request, activities)
      .filter(activity =>
        dayOf(activity.start) >= from &&
        dayOf(activity.start) <= to
      );

    const goals = await Goal.find({
      studentId: request.studentId
    });

    const sharedGoals = limitGoals(request, goals);

    const goalsWithProgress = sharedGoals.map(goal => {
      const totals = sumByCategory(
        sharedActivities,
        goal.weekStart,
        addDays(goal.weekStart, 6)
      );

      return {
        ...clean(goal),
        progress: goalProgress(goal, totals[goal.categoryId] || 0)
      };
    });

    const student = await User.findOne({
      id: request.studentId
    });

    if (student === null) {
      return fail(res, 404, "Not found.");
    }

    const visibleActivities = sharedActivities.map(activity => {
      const record = clean(activity);
      delete record.notes;
      return record;
    });

    res.json({
      request: clean(request),
      student: {
        id: student.id,
        mentorName: student.mentorName
      },
      activities: visibleActivities,
      goals: goalsWithProgress
    });
  }
  catch (ex) {
    failFromException(res, ex);
  }
});



router.get("/mentor/goals/:goalId", currentUser, requireRole("mentor"), async function (req, res) {
  try {
    const goal = await Goal.findOne({
      id: req.params.goalId
    });

    if (goal === null) {
      return fail(res, 404, "Not found.");
    }

    const request = await findRequestForGoal(
      req.user.id,
      goal.id
    );

    if (request === null || request.studentId !== goal.studentId) {
      return fail(
        res,
        403,
        "Permission withdrawn: you no longer have access to this goal."
      );
    }

    const activities = await Activity.find({
      studentId: request.studentId
    });

    const sharedActivities = limitActivities(request, activities);

    const totals = sumByCategory(
      sharedActivities,
      goal.weekStart,
      addDays(goal.weekStart, 6)
    );

    const logged = totals[goal.categoryId] || 0;
    const progress = goalProgress(goal, logged);

    const feedback = await Feedback.find({
      goalId: goal.id,
      removed: false
    }).sort({ date: -1 });

    const student = await User.findOne({
      id: request.studentId
    });

    if (student === null) {
      return fail(res, 404, "Not found.");
    }

    res.json({
      goal: clean(goal),
      progress: progress,
      student: {
        mentorName: student.mentorName
      },
      request: clean(request),
      feedback: cleanAll(feedback)
    });
  }
  catch (ex) {
    failFromException(res, ex);
  }
});


router.post("/mentor/goals/:goalId/feedback", currentUser, requireRole("mentor"), async function (req, res) {
  try {
    const check = validateFeedback(req.body);

    if (!check.ok) {
      return fail(res, 400, check.error);
    }

    const goal = await Goal.findOne({
      id: req.params.goalId
    });

    if (goal === null) {
      return fail(res, 404, "Not found.");
    }

    const request = await findRequestForGoal(
      req.user.id,
      goal.id
    );

    if (request === null || request.studentId !== goal.studentId) {
      return fail(
        res,
        403,
        "Permission withdrawn: you no longer have access to this goal."
      );
    }

    const feedback = await Feedback.create({
      id: makeId("f"),
      goalId: goal.id,
      mentorId: req.user.id,
      type: req.body.type,
      text: String(req.body.text).trim(),
      date: TODAY,
      reported: false,
      removed: false
    });

    res.status(201).json(clean(feedback));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});


router.get("/admin/reports", currentUser, requireRole("admin"), async function (req, res) {
  try {
    const filter = {};

    if (req.query.status === "pending") {
      filter.status = "pending";
    }
    else if (req.query.status === "closed") {
      filter.status = { $in: ["dismissed", "removed"] };
    }

    const reports = await ContentReport.find(filter);
    const result = [];

    for (const report of reports) {
      const feedback = await Feedback.findOne({
        id: report.feedbackId
      });

      const reporter = await User.findOne({
        id: report.reporterId
      });

      result.push({
        ...clean(report),
        feedback: feedback === null ? null : clean(feedback),
        reporter: reporter === null ? null : {
          id: reporter.id,
          name: reporter.name,
          mentorName: reporter.mentorName
        }
      });
    }

    res.json(result);
  }
  catch (ex) {
    failFromException(res, ex);
  }
});


router.put("/admin/reports/:id", currentUser, requireRole("admin"), async function (req, res) {
  try {
    const report = await ContentReport.findOne({
      id: req.params.id
    });

    if (report === null) {
      return fail(res, 404, "Not found.");
    }

    const feedback = await Feedback.findOne({
      id: report.feedbackId
    });

    if (feedback === null) {
      return fail(res, 404, "Not found.");
    }

    const check = validateDecision(req.body, report, feedback);

    if (!check.ok) {
      return fail(res, 400, check.error);
    }

    const decision = req.body.decision;
    const reason = String(req.body.reason).trim();

    await ContentReport.updateOne(
      { id: report.id },
      { $set: { status: decision, decisionReason: reason } }
    );

    if (decision === "removed") {
      await Feedback.updateOne(
        { id: feedback.id },
        { $set: { removed: true } }
      );

      await ContentReport.updateMany(
        { feedbackId: feedback.id, status: "pending" },
        { $set: { status: decision, decisionReason: reason } }
      );
    }

    const updatedReport = await ContentReport.findOne({
      id: report.id
    });

    if (updatedReport === null) {
      return fail(res, 404, "Not found.");
    }

    res.json(clean(updatedReport));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});



module.exports = router;