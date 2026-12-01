// models/Announcement.js  (FROZEN)
const mongoose = require("mongoose");

const announcementSchema = new mongoose.Schema({
  id:       { type: String, required: true },
  title:    { type: String, required: true },
  body:     { type: String, required: true },
  audience: { type: String, enum: ["students", "mentors", "all"], required: true },
  status:   { type: String, enum: ["draft", "published", "unpublished"], default: "draft" },
  date:     { type: String, default: "" }
});

module.exports = mongoose.model("Announcement", announcementSchema);
