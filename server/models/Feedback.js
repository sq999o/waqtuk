// models/Feedback.js  (FROZEN)
const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema({
  id:       { type: String, required: true },
  goalId:   { type: String, required: true },
  mentorId: { type: String, required: true },
  type:     { type: String, enum: ["comment", "suggestion", "flag"], required: true },
  text:     { type: String, required: true },
  detail:   { type: String, default: "" },
  date:     { type: String, required: true },
  reported: { type: Boolean, default: false },
  removed:  { type: Boolean, default: false }
});

module.exports = mongoose.model("Feedback", feedbackSchema);
