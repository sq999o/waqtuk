// models/Category.js  (FROZEN)
const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
  id:      { type: String, required: true },
  name:    { type: String, required: true },
  color:   { type: String, default: "#9AA0A6" },
  type:    { type: String, enum: ["default", "custom"], required: true },
  active:  { type: Boolean, default: true },
  ownerId: { type: String, default: null }
});

module.exports = mongoose.model("Category", categorySchema);
