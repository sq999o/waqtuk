// models/Usage.js  (FROZEN)
// One document with the counts for a 7 day range (the same numbers as usage.json in Phase 4).
const mongoose = require("mongoose");

const usageSchema = new mongoose.Schema({
  students:   { type: Number, default: 0 },
  mentors:    { type: Number, default: 0 },
  activities: { type: Number, default: 0 },
  requests:   { type: Number, default: 0 },
  reports:    { type: Number, default: 0 }
});

module.exports = mongoose.model("Usage", usageSchema);
