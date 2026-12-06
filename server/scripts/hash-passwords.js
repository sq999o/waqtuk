// scripts/hash-passwords.js - Dev 4. One-time step for a database that was seeded before passwords
// were hashed: replaces every plain-text password with its salted hash. Other data is not touched,
// and running it again changes nothing.   Run in server/:  npm run hash-passwords
// It uses MONGODB_URI like the seed (local MongoDB when it is not set). Never write the connection
// string in a file or paste it into a chat or AI tool.
const mongoose = require("mongoose");
const { connect } = require("../db");
const User = require("../models/User");
const { isHashed, hashPassword } = require("../shared/password");

async function run() {
  await connect();

  const users = await User.find({});
  let changed = 0;

  for (const user of users) {
    if (typeof user.password !== "string" || isHashed(user.password)) continue;

    await User.updateOne({ _id: user._id }, { $set: { password: await hashPassword(user.password) } });
    changed++;
  }

  console.log("Hashed " + changed + " of " + users.length + " passwords (" + (users.length - changed) + " were already hashed)");
  await mongoose.disconnect();
}

run().catch(function (ex) {
  console.log("hash-passwords failed: " + ex.message);
  process.exit(1);
});
