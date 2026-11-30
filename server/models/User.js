// models/User.js  (FROZEN: the shape comes from section 4 of the Phase 4 agreements)
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  id:         { type: String, required: true },
  name:       { type: String, required: true },
  mentorName: { type: String, default: "" },
  email:      { type: String, required: true },
  password:   { type: String, required: true },
  role:       { type: String, enum: ["student", "mentor", "admin"], required: true },
  status:     { type: String, enum: ["active", "suspended"], default: "active" }
});

module.exports = mongoose.model("User", userSchema);
