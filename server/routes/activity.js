

const express = require('express');

const Activity = require('../models/Activity');
const Category = require('../models/Category');
const Goal = require('../models/Goal');
const Usage = require('../models/Usage');

const currentUser = require('../middleware/currentUser');
const requireRole = require('../middleware/requireRole');

const {
  validateActivity,
  validateDates,
  validatePeriod,
  validateReportRange
} = require('../validators/activity');

const { makeId } = require('../shared/ids');
const { clean, cleanAll } = require('../shared/clean');

const {
  dayOf,
  getPeriodRange,
  getPreviousRange,
  startOfWeek,
  endOfWeek,
  addDays,
  daysInRange
} = require('../shared/time');

const {
  sumByCategory,
  totalMinutes,
  percentages,
  topCategoryId,
  compare
} = require('../shared/stats');

const { goalSummary, goalProgress } = require('../shared/goals');

const { fail, failFromException } = require('../shared/http');

const router = express.Router();

router.use('/activities', currentUser, requireRole('student'));
router.use('/dashboard', currentUser, requireRole('student'));
router.use('/reports', currentUser, requireRole('student'));

router.get('/activities', async function (req, res) {
  try {
    const { from, to } = req.query;

    const dates = validateDates(from, to, false);

    if (!dates.ok) {
      return fail(res, 400, dates.error);
    }

    const activities = await Activity.find({
      studentId: req.user.id
    }).sort({ start: -1 });

    const shown = activities.filter(a =>
      (!from || dayOf(a.start) >= from) &&
      (!to || dayOf(a.start) <= to)
    );

    res.json(cleanAll(shown));

  } catch (ex) {
    failFromException(res, ex);
  }
});

router.get('/activities/:id', async function (req, res) {
  try {
    const activity = await Activity.findOne({
      id: req.params.id,
      studentId: req.user.id
    });

    if (activity === null) {
      return fail(res, 404, 'Not found.');
    }

    res.json(clean(activity));

  } catch (ex) {
    failFromException(res, ex);
  }
});

router.post('/activities', async function (req, res) {
  try {
    const body = req.body;

    const others = await Activity.find({
      studentId: req.user.id
    });

    const categories = await Category.find({});

    const check = validateActivity(body, {
      activities: others,
      categories
    });

    if (!check.ok) {
      return fail(res, 400, check.error);
    }

    const activity = await Activity.create({
      id: makeId('a'),
      studentId: req.user.id,
      categoryId: body.categoryId,
      start: body.start,
      end: body.end,
      notes: body.notes || ''
    });

    res.status(201).json(clean(activity));

  } catch (ex) {
    failFromException(res, ex);
  }
});

router.put('/activities/:id', async function (req, res) {
  try {
    const activity = await Activity.findOne({
      id: req.params.id,
      studentId: req.user.id
    });

    if (activity === null) {
      return fail(res, 404, 'Not found.');
    }

    const pick = (value, oldValue) =>
      value === undefined ? oldValue : value;

    const merged = {
      categoryId: pick(req.body.categoryId, activity.categoryId),
      start: pick(req.body.start, activity.start),
      end: pick(req.body.end, activity.end),
      notes: pick(req.body.notes, activity.notes)
    };

    const all = await Activity.find({
      studentId: req.user.id
    });

    const others = all.filter(a => a.id !== activity.id);
    const categories = await Category.find({});

    const check = validateActivity(merged, {
      activities: others,
      categories
    });

    if (!check.ok) {
      return fail(res, 400, check.error);
    }

    await Activity.updateOne(
      {
        id: activity.id,
        studentId: req.user.id
      },
      {
        $set: merged
      }
    );

    const saved = await Activity.findOne({
      id: activity.id,
      studentId: req.user.id
    });

    res.json(clean(saved));

  } catch (ex) {
    failFromException(res, ex);
  }
});

router.delete('/activities/:id', async function (req, res) {
  try {
    const result = await Activity.deleteOne({
      id: req.params.id,
      studentId: req.user.id
    });

    if (result.deletedCount === 0) {
      return fail(res, 404, 'Not found.');
    }

    res.sendStatus(204);

  } catch (ex) {
    failFromException(res, ex);
  }
});

router.get('/dashboard', async function (req, res) {
  try {
    const period = req.query.period === undefined
      ? 'week'
      : req.query.period;

    const offset = req.query.offset === undefined
      ? '0'
      : req.query.offset;

    const check = validatePeriod(period, offset);

    if (!check.ok) {
      return fail(res, 400, check.error);
    }

    const numberOffset = Number(offset);

    const range = getPeriodRange(period, numberOffset);
    const previous = getPreviousRange(period, numberOffset);

    const activities = await Activity.find({
      studentId: req.user.id
    });

    const categories = await Category.find({});

    const totals = sumByCategory(
      activities,
      range.from,
      range.to
    );

    const total = totalMinutes(
      activities,
      range.from,
      range.to
    );

    const previousTotal = totalMinutes(
      activities,
      previous.from,
      previous.to
    );

    const comparison = compare(total, previousTotal);

    const activeCategories = categories.filter(
      c => totals[c.id] > 0
    );

    const percents = percentages(
      activeCategories.map(c => totals[c.id])
    );

    const byCategory = activeCategories.map((c, index) => ({
      categoryId: c.id,
      minutes: totals[c.id],
      percent: percents[index]
    }));

    const topId = topCategoryId(totals, categories);

    const weekStart = startOfWeek(range.to);
    const weekEnd = endOfWeek(weekStart);

    const goals = await Goal.find({
      studentId: req.user.id,
      weekStart
    });

    const weekTotals = sumByCategory(
      activities,
      weekStart,
      weekEnd
    );

    const summary = goalSummary(goals, weekTotals);

    res.json({
      range,
      totalMinutes: total,
      previousTotal,
      comparison,
      byCategory,
      topCategoryId: topId ?? null,
      goalSummary: summary
    });

  } catch (ex) {
    failFromException(res, ex);
  }
});

router.get('/reports', async function (req, res) {
  try {
    const { from, to } = req.query;

    const check = validateReportRange(from, to);

    if (!check.ok) {
      return fail(res, 400, check.error);
    }

    const range = { from, to };

    const days = daysInRange(from, to);

    const previousRange = {
      from: addDays(from, -days),
      to: addDays(from, -1)
    };

    const activities = await Activity.find({
      studentId: req.user.id
    });

    const categories = await Category.find({});

    const goals = await Goal.find({
      studentId: req.user.id
    });

    const totals = sumByCategory(
      activities,
      from,
      to
    );

    const total = totalMinutes(
      activities,
      from,
      to
    );

    const previousTotal = totalMinutes(
      activities,
      previousRange.from,
      previousRange.to
    );

    const comparison = compare(total, previousTotal);

    const activeCategories = categories.filter(
      c => totals[c.id] > 0
    );

    const percents = percentages(
      activeCategories.map(c => totals[c.id])
    );

    const byCategory = activeCategories.map((c, index) => ({
      categoryId: c.id,
      minutes: totals[c.id],
      percent: percents[index]
    }));

    const topId = topCategoryId(totals, categories);

    const reportGoals = [];

    for (const goal of goals) {
      if (goal.weekStart >= from && goal.weekStart <= to) {

        const weekTotals = sumByCategory(
          activities,
          goal.weekStart,
          endOfWeek(goal.weekStart)
        );

        const minutes = weekTotals[goal.categoryId] || 0;

        reportGoals.push({
          ...clean(goal),
          progress: goalProgress(goal, minutes)
        });
      }
    }

    res.json({
      range,
      totalMinutes: total,
      previousRange,
      previousTotal,
      comparison,
      byCategory,
      topCategoryId: topId ?? null,
      goals: reportGoals
    });

  } catch (ex) {
    failFromException(res, ex);
  }
});

router.get(
  '/admin/usage',
  currentUser,
  requireRole('admin'),
  async function (req, res) {
    try {
      const { from, to } = req.query;

      const check = validateReportRange(from, to);

      if (!check.ok) {
        return fail(res, 400, check.error);
      }

      const days = daysInRange(from, to);

      const usage = await Usage.findOne({});

      const counts = {
        students: usage?.students || 0,
        mentors: usage?.mentors || 0,
        activities: usage?.activities || 0,
        requests: usage?.requests || 0,
        reports: usage?.reports || 0
      };

      res.json({
        students: Math.round(counts.students * days / 7),
        mentors: Math.round(counts.mentors * days / 7),
        activities: Math.round(counts.activities * days / 7),
        requests: Math.round(counts.requests * days / 7),
        reports: Math.round(counts.reports * days / 7)
      });

    } catch (ex) {
      failFromException(res, ex);
    }
  }
);

module.exports = router;
