// seed/run.js  (FROZEN) - fills MongoDB from the Phase 4 JSON files.   Run:  npm run seed
// For each collection it deletes the old documents and inserts the file's records.
// The JSON files stay owned by the developer who wrote them in Phase 4 (src/data/*.json).
const path = require("path");
const mongoose = require("mongoose");
const { connect } = require("../db");
const { hashPassword } = require("../shared/password");

const User = require("../models/User");
const Category = require("../models/Category");
const Activity = require("../models/Activity");
const Goal = require("../models/Goal");
const SharingRequest = require("../models/SharingRequest");
const Feedback = require("../models/Feedback");
const Announcement = require("../models/Announcement");
const ContentReport = require("../models/ContentReport");
const Usage = require("../models/Usage");

// [model, file in src/data]. usage.json is one object, the others are arrays.
const lists = [
  [User, "users.json"],
  [Category, "categories.json"],
  [Activity, "activities.json"],
  [Goal, "goals.json"],
  [SharingRequest, "sharing.json"],
  [Feedback, "feedback.json"],
  [Announcement, "announcements.json"],
  [ContentReport, "reports.json"],
  [Usage, "usage.json"]
];

async function run() {
  await connect();

  for (const [Model, file] of lists) {
    let records;

    try {
      records = require(path.join(__dirname, "..", "..", "src", "data", file));
    }
    catch (ex) {
      console.log("Skipped " + file + " (file not found)");
      continue;
    }

    if (!Array.isArray(records)) records = [records];

    // Warn about JSON fields that the schema does not have (they would be dropped silently).
    const unknown = new Set();

    for (const record of records) {
      for (const key of Object.keys(record)) {
        if (!Model.schema.paths[key]) unknown.add(key);
      }
    }

    if (unknown.size > 0) {
      console.log("WARNING " + file + ": fields not in the schema and not saved: " + [...unknown].join(", "));
    }

    // The JSON file keeps the readable demo password; only the hash goes into the database.
    if (Model === User) {
      records = records.map(record => ({ ...record, password: hashPassword(record.password) }));
    }

    await Model.deleteMany({});
    await Model.create(records);

    console.log("Seeded " + file + ": " + records.length + " records");
  }

  await mongoose.disconnect();
}

run().catch(function (ex) {
  console.log("Seed failed: " + ex.message);
  process.exit(1);
});
