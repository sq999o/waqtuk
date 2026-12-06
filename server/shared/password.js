// shared/password.js - Dev 4. Passwords are stored as salted hashes, never as plain text.
// Uses scrypt from Node's own crypto module (no extra package). A stored value looks like
//   scrypt$<salt: 16 random bytes in hex>$<hash: 64 bytes in hex>
// A new random salt for every password means two users with the same password get different hashes.
const crypto = require("crypto");
const { promisify } = require("util");

const scrypt = promisify(crypto.scrypt);
const PREFIX = "scrypt";
const SALT_BYTES = 16;
const KEY_BYTES = 64;

// True when the value already has the hash format above (so it is never hashed twice).
function isHashed(value) {
  if (typeof value !== "string") return false;

  const parts = value.split("$");

  return parts.length === 3 && parts[0] === PREFIX &&
    /^[0-9a-f]{32}$/.test(parts[1]) && /^[0-9a-f]{128}$/.test(parts[2]);
}

async function hashPassword(plain) {
  const salt = crypto.randomBytes(SALT_BYTES).toString("hex");
  const key = await scrypt(String(plain), salt, KEY_BYTES);

  return PREFIX + "$" + salt + "$" + key.toString("hex");
}

// Hashes the given password with the stored salt and compares in constant time.
// Anything that is not a hash in the format above never matches.
async function verifyPassword(plain, stored) {
  if (typeof plain !== "string" || !isHashed(stored)) return false;

  const [, salt, hash] = stored.split("$");
  const expected = Buffer.from(hash, "hex");
  const actual = await scrypt(plain, salt, KEY_BYTES);

  return crypto.timingSafeEqual(actual, expected);
}

module.exports = { isHashed, hashPassword, verifyPassword };
