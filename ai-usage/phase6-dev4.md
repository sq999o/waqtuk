### Dev 4: Saeed Ibrahim Alorayj (accounts and sharing)

Never write a connection string, key or .env line here or in any AI tool: write [REDACTED].

- **AI tools used (name and version, or "none"):** Claude Code (Anthropic), the same cloud session as my Phase 5 work (the model name is in the session export).
- **What I used them for (design, code, tests, docs, debugging):** fixing the known issue "plain-text demo passwords" (KI-02) reported by the team: storing passwords as salted scrypt hashes, checking them at login, a one-time command to convert a database seeded before the change, tests, and the documentation of the change; writing the demo accounts document and the script of the video; preparing my block of the AI declaration, my evidence folder and the Blackboard submission text.
- **Files where AI helped (paths):** `server/shared/password.js` (new), `server/models/User.js` (hash on save, agreed with Dev 1), `server/routes/accounts.js` (register and login), `server/scripts/hash-passwords.js` (new), `server/test/password.test.js` (new), `server/package.json` (the `test` and `hash-passwords` scripts), `docs/api-accounts.md`, `README.md` and `docs/DEPLOYMENT.md` (the sentences about passwords) (all in the pull request of `dev4/deploy-password-hashing`); `docs/DEMO_ACCOUNTS.md`, `docs/VIDEO_SCRIPT.md`, this file (pull request of `dev4/deploy-demo-and-video`). Not in the repository: my block of the Phase 6 AI declaration, my evidence folder and the Blackboard submission text.
- **What I checked or changed myself:** [to be filled by Saeed: for example, the Windows test of the password change, the live login with the demo accounts, recording the video]
- **I can explain every line I committed:** yes / no
