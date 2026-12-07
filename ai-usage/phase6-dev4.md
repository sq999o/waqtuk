### Dev 4: Saeed Ibrahim Alorayj (accounts and sharing)

Never write a connection string, key or .env line here or in any AI tool: write [REDACTED].

- **AI tools used (name and version, or "none"):** Claude Code (Anthropic), the same cloud session as my Phase 5 work (the model name is in the session export).
- **What I used them for (design, code, tests, docs, debugging):** drafting a fix for the known issue "plain-text demo passwords" (KI-02) in pull request #84; the team leader merged his own fix instead (#87), so #84 was closed without merging, and the AI tool checked that the leader's fix passes `npm test` and every request of `server/http/accounts.http`; writing the demo accounts document; updating the password note in my API document; preparing my block of the AI declaration, my evidence folder and the Blackboard submission text.
- **Files where AI helped (paths):** `docs/DEMO_ACCOUNTS.md` (new), `docs/api-accounts.md` (the "Known limits" note about passwords), this file (pull request #85). Pull request #84 (`server/shared/password.js`, `server/models/User.js`, `server/routes/accounts.js` and others) was closed and none of it is on `main`. Not in the repository: my block of the Phase 6 AI declaration, my evidence folder and the Blackboard submission text.
- **What I checked or changed myself:** [Saeed: write here what you did yourself, for example signing in on the live site with the three demo accounts]
- **I can explain every line I committed:** [Saeed: write yes or no]
