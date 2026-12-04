// models/Goal.js  (FROZEN)
const mongoose = require("mongoose");

const goalSchema = new mongoose.Schema({
  id:            { type: String, required: true },
  studentId:     { type: String, required: true },
  categoryId:    { type: String, required: true },
  weekStart:     { type: String, required: true },
  targetMinutes: { type: Number, required: true, min: 60, max: 10080 },
  direction:     { type: String, enum: ["atLeast", "atMost"], required: true }
});

module.exports = mongoose.model("Goal", goalSchema);
