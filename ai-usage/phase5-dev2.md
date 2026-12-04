### Dev 2: Fahad Altuwayjiri (categories, announcements and profile)

Edit only this file. The team leader copies the four files into the "Phase 5 - Back-End" section of AI_USAGE.md at submission time.
Never write a connection string, key or .env line here or in any AI tool: write [REDACTED].

- **AI tools used (name and version, or "none"):**
- **What I used them for (design, code, tests, docs, debugging):**
- **Files where AI helped (paths):**
- **What I checked or changed myself:**
- **I can explain every line I committed:** yes / no
- **AI tools used (name and version, or "none"):** Claude Code (Claude Opus 5.5), in the Claude desktop app on my laptop, in the same session I used for Phase 4. No other AI tool or autocomplete.
- **What I used them for (design, code, tests, docs, debugging):**
  - going through the Phase 5 work split, the code guide and the starter kit with me, and planning my slice step by step
  - Day 0 setup: installing MongoDB locally (with my approval), seeding and starting the server
  - writing my validator, my 17 routes, the REST Client file, the API document and the front-end API file, and wiring my six pages
  - testing: scripts against a freshly seeded database for every endpoint and error, a runner that checks my `.http` file from top to bottom, and browser tests of my pages with the API running
  - debugging: it found that the kit's seed stores categories in a random order (reported to the team leader) and sorted my lists by `_id` to keep seed order
  - drafting commit messages, PR descriptions and this file for me to look over
- **Files where AI helped (paths):**
  - `server/validators/category.js`
  - `server/routes/catalog.js`
  - `server/http/catalog.http`
  - `docs/api-catalog.md`
  - `src/api/catalog.js`
  - `src/pages/student/Categories.jsx`, `src/pages/admin/AdminCategories.jsx`, `src/pages/admin/AdminAnnouncements.jsx`, `src/pages/mentor/MentorAnnouncements.jsx`, `src/pages/student/Profile.jsx`, `src/pages/student/profile/ProfileCard.jsx` (MentorProfile uses ProfileCard)
  - this file
  - The starter kit files (commit `a47609b`) were added unchanged from the team leader's kit; the AI did not write them.
- **What I checked or changed myself:**
  - I decided the order of work, reviewed every piece before committing it, and made every commit and push from my own account (one branch and one pull request per step, each under 400 changed lines).
  - I checked that the error texts are the same as my Phase 4 validator, so the pages show `res.error` unchanged.
  - I checked the "done when" points of my task sheet: Reading of s1 shows 4 activities and 1 goal and moves them on delete, duplicate and empty names return the exact texts, publish and unpublish change what a student and a mentor see, and a used email is rejected.
  - Every step passed `npm test`, `npm run build` and `npm run check:contracts`, and `catalog.http` runs top to bottom on a fresh seed (68 of 68).
  - Commits with AI help end with `Assisted-by: Claude Code (Claude Opus 5.5)`.
- **I can explain every line I committed:** yes
