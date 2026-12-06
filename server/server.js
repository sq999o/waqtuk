// server.js - creates the Express server and mounts the four slices.
// FROZEN FILE: do not edit. A slice appears automatically when its folder exists.
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { connect } = require("./db");

const app = express();

app.disable("x-powered-by");

// CLIENT_ORIGIN (optional): the address of the front-end, for example https://waqtuk-app.onrender.com.
// When it is set only that site may call the API from a browser; when it is not set every site may (local work).
const clientOrigin = process.env.CLIENT_ORIGIN;
app.use(cors(clientOrigin ? { origin: clientOrigin.split(",").map(o => o.trim()) } : {}));
app.use(morgan("dev"));
app.use(express.json());

app.get("/api/health", function (req, res) {
  res.json({ ok: true });
});

// routes/lookups.js is part of the kit. The four slice files are written by their owners:
// routes/activity.js, routes/catalog.js, routes/goals.js, routes/accounts.js
const slices = ["lookups", "activity", "catalog", "goals", "accounts"];

for (const name of slices) {
  try {
    app.use("/api", require("./routes/" + name));
    console.log("Mounted slice: " + name);
  }
  catch (ex) {
    // Only a slice that does not exist yet is skipped. A real error in a slice stops the server.
    if (ex.code === "MODULE_NOT_FOUND" && ex.message.includes("routes/" + name)) {
      console.log("Slice not ready yet: " + name);
    }
    else {
      throw ex;
    }
  }
}

// Any other /api path
app.use("/api", function (req, res) {
  res.status(404).json({ error: "Route not found" });
});

const port = process.env.PORT || 8080;

connect()
  .then(function () {
    app.listen(port, function () {
      console.log("Waqtuk server listening on port " + port + "...");
    });
  })
  .catch(function (ex) {
    console.log("Cannot connect to MongoDB: " + ex.message);
  });
