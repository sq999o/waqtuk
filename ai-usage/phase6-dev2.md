### Dev 2: Fahad Altuwayjiri (security, configuration and performance)

- **AI tools used (name and version, or "none"):** Claude Code (Claude Opus 5.5), in the Claude desktop app on my laptop, in the same session I used for Phases 4 and 5.
- **What I used them for (design, code, tests, docs, debugging):**
  - reading the Phase 6 documents and planning my part
  - searching the repository and its whole Git history for secrets, and comparing the environment variables in the code with `docs/DEPLOYMENT.md`
  - reviewing CORS, and writing and testing a proposed change on a separate small test server (not in the repository)
  - checking the production build, `npm audit` and the routes without sign-in
  - checking the live site: HTTPS, redirects, headers, CORS, mixed content, direct links and speed
  - checking the live CORS and the repository again on 7 December, after the team leader applied the changes
  - writing and updating `docs/SECURITY.md` and drafting this file
- **Files where AI helped (paths):**
  - `docs/SECURITY.md`: written by the AI from the checks above
  - `ai-usage/phase6-dev2.md` (this file)
  - I changed no application code myself. The CORS lines of `server/server.js` and the added `.gitignore` rules were written by the AI in my session as proposals; the team leader applied them (PR #88).
- **What I checked or changed myself:** I gave the assistant the team documents and the live address, and told it to follow the new work split. I signed in on the live site myself as the demo student, so that the student pages could be checked and measured. I made the commits and the pushes of my files from my own account.
- **I can explain every line I committed:** yes. The assistant explained `docs/SECURITY.md` to me section by section before I answered.
- **Evidence:** rows F01 to F06 of the Phase 6 AI declaration; the Phase 6 part of my Claude Code session (F01) and the outputs are in `Fahad_Altuwayjiri/` in the Phase 6 evidence ZIP.
