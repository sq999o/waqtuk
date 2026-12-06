// test/password.test.js - Dev 4. Checks shared/password.js and the User model's save hook
// (no database needed).   Run: npm test
const assert = require("assert");
const { isHashed, hashPassword, verifyPassword } = require("../shared/password");
const User = require("../models/User");

// Runs the model's "save" middleware the way user.save() would, without a database.
function runSaveHooks(doc) {
  return new Promise(function (resolve, reject) {
    User.schema.s.hooks.execPre("save", doc, [], function (err) { if (err) reject(err); else resolve(); });
  });
}

async function main() {
  const hash = await hashPassword("Password1");

  // Format: scrypt$<32 hex salt>$<128 hex hash>, and the plain password is not in it.
  assert.ok(isHashed(hash));
  assert.ok(!hash.includes("Password1"));

  // Same password, new salt: a different hash every time.
  const again = await hashPassword("Password1");
  assert.notStrictEqual(hash, again);

  // Verify: right password, wrong password, other case, spaces, empty, missing.
  assert.strictEqual(await verifyPassword("Password1", hash), true);
  assert.strictEqual(await verifyPassword("Password1", again), true);
  assert.strictEqual(await verifyPassword("Password2", hash), false);
  assert.strictEqual(await verifyPassword("password1", hash), false);
  assert.strictEqual(await verifyPassword(" Password1 ", hash), false);
  assert.strictEqual(await verifyPassword("", hash), false);
  assert.strictEqual(await verifyPassword(undefined, hash), false);

  // A plain stored value is never accepted by verifyPassword.
  assert.strictEqual(isHashed("Password1"), false);
  assert.strictEqual(isHashed("scrypt$abc$def"), false);
  assert.strictEqual(isHashed(undefined), false);
  assert.strictEqual(await verifyPassword("Password1", "Password1"), false);

  // The User model's save hook (used by the seed and by register) hashes a plain password once.
  const user = new User({ id: "t1", name: "Test", email: "t@example.com", password: "Password1", role: "student" });
  await runSaveHooks(user);
  assert.ok(isHashed(user.password));
  assert.strictEqual(await verifyPassword("Password1", user.password), true);

  const saved = user.password;
  await runSaveHooks(user);
  assert.strictEqual(user.password, saved);   // already a hash: not hashed twice

  console.log("password tests passed");
}

main().catch(function (ex) {
  console.error(ex);
  process.exit(1);
});
