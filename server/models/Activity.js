// models/Activity.js  (FROZEN)
// start and end are text like '2026-11-07T09:00', exactly as in the front end.
const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema({
  id:         { type: String, required: true },
  studentId:  { type: String, required: true },
  categoryId: { type: String, required: true },
  start:      { type: String, required: true },
  end:        { type: String, required: true },
  notes:      { type: String, default: "" }
});

module.exports = mongoose.model("Activity", activitySchema);
