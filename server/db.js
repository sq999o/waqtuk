// db.js - connects to MongoDB (same idea as db.js in the Music API of the course)
const mongoose = require("mongoose");

const url = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/waqtuk";

function connect() {
  return mongoose.connect(url);
}

module.exports = { connect };
