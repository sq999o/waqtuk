// shared/password.js - password hashing with the scrypt function built into Node (no extra package).
// A stored password looks like  scrypt$<salt>$<hash>  (both in hex). The salt is random per password.
const crypto = require("crypto");

const PREFIX = "scrypt";
const KEY_LENGTH = 64;

function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(plain), salt, KEY_LENGTH).toString("hex");

  return PREFIX + "$" + salt + "$" + hash;
}

// True only when the stored value is a hash of this password. A value that is not in the format
// above (for example an old plain-text password) never matches.
function verifyPassword(plain, stored) {
  if (typeof stored !== "string" || typeof plain !== "string") return false;

  const parts = stored.split("$");

  if (parts.length !== 3 || parts[0] !== PREFIX) return false;

  const expected = Buffer.from(parts[2], "hex");
  const actual = crypto.scryptSync(plain, parts[1], KEY_LENGTH);

  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

module.exports = { hashPassword, verifyPassword };
