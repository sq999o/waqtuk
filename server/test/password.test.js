// test/password.test.js - checks shared/password.js (no database needed).  Run: npm test
const assert = require("assert");
const { hashPassword, verifyPassword } = require("../shared/password");

const stored = hashPassword("Password1");

assert.ok(stored.startsWith("scrypt$"));
assert.ok(!stored.includes("Password1"));
assert.strictEqual(verifyPassword("Password1", stored), true);
assert.strictEqual(verifyPassword("password1", stored), false);
assert.strictEqual(verifyPassword("", stored), false);
assert.notStrictEqual(hashPassword("Password1"), stored);   // a new random salt every time
assert.strictEqual(verifyPassword("Password1", "Password1"), false);   // old plain text never matches
assert.strictEqual(verifyPassword("Password1", undefined), false);
assert.strictEqual(verifyPassword(undefined, stored), false);

console.log("Password tests passed.");
