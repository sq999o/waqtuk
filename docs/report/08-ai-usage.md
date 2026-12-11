# h. AI Usage Statement

Hammad Albalawi — 202340110 (written from `AI_USAGE.md` and the declarations of every milestone)

## Summary of AI use (Milestones 1 to 7)

AI tools were used in every milestone except where a member declared that he used none. Each member signed an individual declaration in every milestone, and each member's own record is in `AI_USAGE.md` (Phases 4 to 6, one section per phase) and in `ai-usage/`. The table below is taken from those declarations.

| Phase | AI tool (version) | Used by | Purpose | Parts of the system or documents affected |
| --- | --- | --- | --- | --- |
| 1 | ChatGPT (model not recorded) | Hammad | Organizing the project idea, the details and the team names into a structured English document | The Phase 1 document. Fahad, Saeed and Abdallah used no AI |
| 2 | ChatGPT (GPT-5.6) | Fahad | Drafting the proposal slide deck, then expanding it from 4 to 7 slides | The proposal deck |
| 2 | ChatGPT (model not recorded) | Saeed | Reviewing the proposal against the instructor's requirements | Slide design and revisions |
| 2 | Claude Opus 5.5 | Abdallah | Turning six written user activities into a visual storyboard | Storyboard (slides 7 and 8). Hammad used no AI |
| 3 | ChatGPT (GPT-5.6) | Fahad | Drafting the functional requirements for the three roles and merging the non-functional section | Section 3.1 and the formatting of the requirements document |
| 3 | ChatGPT (model not recorded) | Saeed | Drafting and reviewing the target users section | Section 02, Target Users |
| 3 | Claude Opus 5.5 | Abdallah | Preparing the requirements document template and the wireframes | Template, KFUPM styling and 18 medium-fidelity wireframes |
| 3 | Claude (claude-opus-5-5, claude.ai) | Hammad | Writing the non-functional requirements and adding his row to the team table | Section 3.2 and the team members table |
| 4 | Claude in the claude.ai web chat and Claude Code (Claude Sonnet 5.5) | Hammad | Design handoff, development agreements and work split; coaching and code help for the front-end | Activities, Dashboard, Calendar, Reports and Administration pages; shared agreements |
| 4 | Claude Code (Claude Opus 5.5) | Fahad | Writing and explaining his components, category and announcement logic, sidebar and pages | UI components, sidebar, categories, announcements and profile |
| 4 | ChatGPT (GPT-6) | Abdallah | Generating and revising components, actions, selectors, seed data and CSS; debugging and testing guidance | Goals, feedback, mentor views and moderation, shared components |
| 4 | ChatGPT and its coding assistant (Codex) | Saeed | Project skeleton, accounts and sharing code, tests and documents | Skeleton, login, sharing, mentor pages and Admin Users |
| 5 | Claude Code (Claude Sonnet 5.5) and Claude in the claude.ai chat | Hammad | Starter kit, shared agreements and code guide (chat); coaching, API document, tests and page wiring (Claude Code) | The starter kit; the activity API, its document and five pages |
| 5 | Claude Code (Claude Opus 5.5) | Fahad | Catalog validator and 17 routes, REST Client requests, API document and six pages | Categories, announcements and profile API and pages |
| 5 | ChatGPT (GPT-6 family) | Abdallah | Goals, feedback and moderation validators and 11 endpoints, REST Client requests, API document and pages | Goals, feedback and moderation API and pages |
| 5 | Claude Code (Claude Opus 5.5) | Saeed | Accounts back end, API document and six pages | Accounts and sharing API and pages |
| 6 | Claude Code (Claude Sonnet 5.5) | Hammad | Deployment guidance, small code changes, deployment guide, planning documents | `src/api/http.js`, the login page, `docs/DEPLOYMENT.md` |
| 6 | Claude Code (Claude Opus 5.5) | Fahad | Security and configuration review, `docs/SECURITY.md` | The security report |
| 6 | ChatGPT (GPT-6) | Abdallah | Test plan, test report and known-issues document | `docs/TEST_REPORT.md`, `docs/KNOWN_ISSUES.md` |
| 6 | Claude Code (Claude Opus 5.5) | Saeed | Drafted a password fix (closed, not merged), demo accounts document | `docs/DEMO_ACCOUNTS.md` |
| 6–7 | Claude Code (Claude Sonnet 5.5) | Hammad | Follow-up after the Phase 6 package: password hashing, Calendar button, CORS limit, `.gitignore`, README and AI usage updates | Password code, `server/server.js`, `Calendar.jsx`, README, `AI_USAGE.md` |
| 7 | Claude Code (Claude Sonnet 5.5) | Hammad | The Phase 7 work split, a script for the student part of the demo video, drafts of his report files | Planning documents, demo script, `docs/report` files of Dev 1 |
| 7 | Claude Code (Claude Opus 5.5) | Saeed | Preparing his part of the live presentation, choosing his Phase 7 tasks, drafts of his report files and of his declaration block | `docs/report/01-overview.md`, `04-code-dev4.md`, `05-open-source.md`, `06-learnings-dev4.md`, `07-timesheet-dev4.md` |
| 7 | ChatGPT (GPT-6 family) | Abdallah | Writing and editing report sections; checking technology versions and selecting code highlights; capture screenshots and write annotations; organising my own learning answers and reported hours; preparing AI declaration blocks and evidence; Git guidance | `docs/report/02-technologies.md`, `03-screenshots.md`, `images/`, `04-code-dev3.md`, `06-learnings-dev3.md`, `07-timesheet-dev3.md`; my Phase 7 declaration and evidence |
fahd should insert his here

## ## Reflection

**What worked well.** AI was most useful when the task was small and the rules were written down first: the exact error messages of Phase 4, the validation order and the response shapes. It turned them into validators, routes and REST Client requests quickly, explained each Git and deployment step, and wrote the first draft of documents that the owner then checked. A frozen starter kit made four people able to work in parallel without waiting for each other.

**Where AI produced errors.** Examples from our own records: a validator accepted dates that do not exist, such as 31 November (fixed after review with real-date checks); the suggested `public/_redirects` file for page refresh does not work on Render, and the rule had to be set in the Render dashboard; one pull request was opened on the wrong base branch and fixed in the next one; one check written by the assistant still expected a plain-text password after the hashing change. The assistants could not run MongoDB or open the live site, so their own tests used in-memory stand-ins.

**How the team verified the output.** Each member read and explained the code before committing it. We ran `npm run build` and `npm run check:contracts` (151 export checks, 22 routes), ran MongoDB and sent every request of the REST Client files ourselves (64 requests for accounts alone), tested the pages in the browser in light and dark mode, tested the live site with the three roles on desktop and two phones (`docs/TEST_REPORT.md`), and kept the secrets (database address, hosting settings) out of every chat, file and screenshot.

## References

- `AI_USAGE.md` in the project repository (Phases 4, 5 and 6) and `ai-usage/` (one file per developer for Phases 5 and 6).
- The AI Usage Declarations (and the Evidence ZIPs from Milestone 4) submitted in Milestones 1 to 3, 4, 5, 6 and 7.
- AI used for the Phase 7 report and video is declared in the Phase 7 declaration (**each member lists his own use there**).
