// routes/lookups.js  (FROZEN) - read-only lists that several pages need, so no slice calls another slice.
//   GET /api/lookups/categories       every default category plus the caller's own custom ones (with `active`)
//   GET /api/lookups/users            public fields of every user: id, name, mentorName, role
//   GET /api/lookups/shared-students  mentors only: accepted requests with the student's public fields
const express = require("express");
const User = require("../models/User");
const Category = require("../models/Category");
const SharingRequest = require("../models/SharingRequest");
const currentUser = require("../middleware/currentUser");
const requireRole = require("../middleware/requireRole");
const { clean, cleanAll } = require("../shared/clean");
const { failFromException } = require("../shared/http");

const router = express.Router();

// Same order as Phase 4: default categories first, then the student's own.
router.get("/lookups/categories", currentUser, async function (req, res) {
  try {
    const categories = await Category.find({
      $or: [{ type: "default" }, { ownerId: req.user.id }]
    });

    res.json(cleanAll(categories));
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

router.get("/lookups/users", currentUser, async function (req, res) {
  try {
    const users = await User.find({});
    const publicUsers = users.map(u => ({
      id: u.id,
      name: u.name,
      mentorName: u.mentorName,
      role: u.role
    }));

    res.json(publicUsers);
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

router.get("/lookups/shared-students", currentUser, requireRole("mentor"), async function (req, res) {
  try {
    const requests = await SharingRequest.find({ mentorId: req.user.id, status: "accepted" });
    const result = [];

    for (const request of requests) {
      const student = await User.findOne({ id: request.studentId });

      if (student === null) continue;

      result.push({
        request: clean(request),
        student: { id: student.id, mentorName: student.mentorName }
      });
    }

    res.json(result);
  }
  catch (ex) {
    failFromException(res, ex);
  }
});

module.exports = router;
