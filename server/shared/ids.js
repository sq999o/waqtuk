// shared/ids.js  (FROZEN) - ids of new records, same idea as makeId in the front end.
function makeId(prefix) {
  return prefix + "-" + Math.random().toString(36).slice(2, 8);
}

module.exports = { makeId };
