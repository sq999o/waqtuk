// models/ContentReport.js  (FROZEN)
const mongoose = require("mongoose");

const contentReportSchema = new mongoose.Schema({
  id:             { type: String, required: true },
  feedbackId:     { type: String, required: true },
  reporterId:     { type: String, required: true },
  reason:         { type: String, required: true },
  details:        { type: String, default: "" },
  status:         { type: String, enum: ["pending", "dismissed", "removed"], default: "pending" },
  decisionReason: { type: String, default: "" },
  date:           { type: String, default: "" }   // when it was submitted, e.g. "2026-11-06"
});

module.exports = mongoose.model("ContentReport", contentReportSchema);
