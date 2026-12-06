// models/User.js  (FROZEN: the shape comes from section 4 of the Phase 4 agreements)
const mongoose = require("mongoose");
const { isHashed, hashPassword } = require("../shared/password");

const userSchema = new mongoose.Schema({
  id:         { type: String, required: true },
  name:       { type: String, required: true },
  mentorName: { type: String, default: "" },
  email:      { type: String, required: true },
  password:   { type: String, required: true },
  role:       { type: String, enum: ["student", "mentor", "admin"], required: true },
  status:     { type: String, enum: ["active", "suspended"], default: "active" }
});

// Dev 4 (agreed with Dev 1): a password is always saved as a salted hash. This runs for every
// save, including User.create in the seed (src/data/users.json keeps the demo password in plain
// text, the database gets only the hash) and in POST /api/auth/register. A value that is
// already a hash is left as it is, so it is never hashed twice.
userSchema.pre("save", async function () {
  if (this.isModified("password") && !isHashed(this.password)) {
    this.password = await hashPassword(this.password);
  }
});

module.exports = mongoose.model("User", userSchema);
