// models/SharingRequest.js  (FROZEN)
const mongoose = require("mongoose");

const sharingRequestSchema = new mongoose.Schema({
  id:        { type: String, required: true },
  studentId: { type: String, required: true },
  mentorId:  { type: String, required: true },
  from:      { type: String, required: true },
  to:        { type: String, required: true },
  scope:     [ String ],
  goalIds:   [ String ],
  status:    {
    type: String,
    enum: ["pending", "accepted", "declined", "cancelled", "revoked", "ended"],
    default: "pending"
  },
  decidedOn: { type: String, default: "" }
});

module.exports = mongoose.model("SharingRequest", sharingRequestSchema);
