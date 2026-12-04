### Dev 4: Saeed Ibrahim Alorayj (accounts and sharing)

Edit only this file. The team leader copies the four files into the "Phase 5 - Back-End" section of AI_USAGE.md at submission time.
Never write a connection string, key or .env line here or in any AI tool: write [REDACTED].

- **AI tools used (name and version, or "none"):** Claude Code (Anthropic), one cloud session started on 4 December 2026. It is separate from the ChatGPT/Codex conversation I used in Phase 4.
- **What I used them for (design, code, tests, docs, debugging):** reading the team's Phase 5 work split, code guide and dependencies against the repository; drafting the accounts validator and routes from my Phase 4 rules and messages; writing the REST Client requests; drafting the API document; testing every request with a temporary in-memory stand-in for the three models (the tool's environment could not run MongoDB). The stand-in script was not committed.
- **Files where AI helped (paths):** `server/validators/account.js`, `server/routes/accounts.js`, `server/http/accounts.http`, `docs/api-accounts.md`, this file.
- **What I checked or changed myself:** I ran MongoDB and the server on my Windows computer, seeded the database, sent the 64 requests of `server/http/accounts.http` myself from top to bottom, and reviewed the results: every status matched its title, and the last request showed that suspending Mentor A changed r3 to `revoked`.
- **I can explain every line I committed:** yes / no
