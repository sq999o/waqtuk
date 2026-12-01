// shared/rules.js  (FROZEN) - two tiny checks that several slices need.
function isBlank(text) {
  return text === undefined || text === null || String(text).trim() === "";
}

function isEmail(text) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(text || "").trim());
}

module.exports = { isBlank, isEmail };
