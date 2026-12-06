# Waqtuk — Phase 6 Known Issues

Owner: Abdallah Al-Mogbel — 202340310 — Dev 3

This document records the three previously identified issues and limitations below. Abdallah confirmed that all listed live tests passed on desktop and both tested phones. No additional failures were reported.

Passing the manual tests does not establish that these previously documented issues have been fixed.

## KI-01 — Slow first request after backend inactivity

- **Where — page:** Login and any page making an API request after the backend has been idle.
- **Where — file/configuration:** Render backend hosting configuration. This is a hosting limitation rather than a confirmed defect in an application source file. Deployment details are documented in `docs/DEPLOYMENT.md`.
- **What happens:** The free backend sleeps when idle. The first request after inactivity can take approximately 30 seconds while the service wakes up.
- **Workaround:** Open the site before testing or presenting, allow the first request to finish, then continue.
- **Solution:** Use a hosting configuration or service plan that keeps the backend running.
- **Who fixes it:** Dev 1 — Hammad Albalawi, owner of deployment and hosting configuration.
- **Status:** Known hosting limitation. No hosting change or resolution was reported.


## KI-02 — Plain-text demo passwords

- **Where — page:** Login — `/`; affects authentication for the student, mentor and admin demo accounts.
- **Where — files:** `src/data/users.json` contains the mock account data; `server/seed/run.js` loads the seed data; `server/routes/accounts.js` handles account authentication.
- **What happens:** Demo passwords are stored and compared as plain text. They are mock credentials for the course demonstration and do not provide production-grade password protection.
- **Solution:** For a production deployment, store salted password hashes and verify submitted passwords against those hashes. Update account creation and seed handling consistently so authentication no longer depends on stored plain-text passwords.
- **Who fixes it:** Dev 4 — Saeed Ibrahim Alorayj, owner of the accounts implementation, handles the authentication changes. Dev 1 — Hammad Albalawi, as leader and owner of kit-file changes, handles required changes to `server/seed/run.js` and any affected kit model files. Changes to seed account data must be coordinated with the leader.
- **Status:** Known demo-security limitation. No password-storage change was reported.

## Other test results

Abdallah confirmed that the listed live tests were completed successfully on desktop, iPhone 14 Pro and Xiaomi 15 Ultra. No additional bugs were reported from those tests.

This document does not claim that the three issues above were resolved. Their owners must confirm any fix, and the affected behavior must be retested before an issue is marked resolved.