# Waqtuk — Phase 6 Known Issues

Owner: Abdallah Al-Mogbel — 202340310 — Dev 3

Updated: 7 December 2026  
Verified deployment: a08af7b, as identified by the team

This register contains three entries: one remaining hosting limitation and two resolved defects. Abdallah confirmed successful verification of the Calendar fix and login with all three demo accounts.

| ID | Issue | Status |
| --- | --- | --- |
| KI-01 | Slow first request after backend inactivity | Known hosting limitation |
| KI-02 | Plain-text password storage | Resolved — scrypt implementation present; three demo logins verified |
| KI-03 | Nested interactive controls on Calendar | Resolved — corrected structure and keyboard/accessibility verification confirmed |

## KI-01 — Slow first request after backend inactivity

- **Where — page:** Login and any page making an API request after the backend has been idle.
- **Where — file/configuration:** Render backend hosting configuration; documented in `docs/DEPLOYMENT.md`.
- **What happens:** The free backend sleeps when idle. The first request can take approximately 30 seconds while the service wakes up.
- **Workaround:** Open the site before testing or presenting and allow the first request to finish.
- **Solution:** Use hosting that keeps the backend running.
- **Who fixes it:** Dev 1 — Hammad Albalawi, owner of deployment and hosting configuration.
- **Status:** Known hosting limitation. No hosting change was reported.

## KI-02 — Plain-text password storage

- **Where — page:** Login (`/`), affecting student, mentor and admin accounts.
- **Where — files:** `server/shared/password.js`, `server/routes/accounts.js` and `server/seed/run.js`. Public demo credentials originate in `src/data/users.json`.
- **Previous behavior:** Passwords were stored and compared as plain text.
- **Implemented solution:** `hashPassword` generates a random salt and uses Node.js scrypt to produce the stored password hash. Registration and seeding call that function. Login calls `verifyPassword`, which checks the stored hash and uses a timing-safe comparison. Stored plain-text values do not pass verification.
- **Demo credentials:** `Password1` remains the published password for the three mock accounts. Its presence in the demo seed source is separate from storing plain-text passwords in the database.
- **Who owns the affected files:** Dev 4 — Saeed Ibrahim Alorayj, for account authentication; Dev 1 — Hammad Albalawi, for shared kit and seed files.
- **Verification:** Abdallah confirmed successful login with student@example.com, mentor@example.com and admin@example.com using Password1 on deployment a08af7b. The supplied source confirms the scrypt implementation and its registration, seed and login integration.
- **Status:** Resolved for the documented password-storage implementation defect. Production database records were not directly inspected as part of the documented verification.

## KI-03 — Nested interactive controls on Calendar

- **Where — page:** Calendar (`/calendar`).
- **Where — file:** `src/pages/student/Calendar.jsx`.
- **Previous behavior:** Activity controls were nested inside a container with `role="button"`, creating an accessibility problem.
- **Implemented solution:** The activity container no longer has `role="button"`. A separate Details button opens the activity details. Other action buttons remain separate controls.
- **Who owns the affected file:** Dev 1 — Hammad Albalawi.
- **Verification:** Abdallah confirmed the requested keyboard and accessibility verification on deployment a08af7b. The supplied source also confirms removal of the former role and addition of the Details control.
- **Status:** Resolved for the documented nested-interactive-control defect. This result is not a claim of comprehensive accessibility certification.

## Related security configuration

The team reports that CORS is restricted in a08af7b. The supplied server code uses the configured client-origin list when provided. Dev 2 owns the security assessment, and Dev 1 owns server kit changes.

No separate CORS test result is claimed here. CORS is not counted as an additional issue in this register.

## Test record

The original desktop and phone results and the follow-up verification are recorded separately in `docs/TEST_REPORT.md`. No additional test failures were reported by Abdallah.