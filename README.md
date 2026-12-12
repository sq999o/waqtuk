# Waqtuk

Waqtuk is a student time and productivity tracker. A student logs what he did and when, sees where his time went, sets weekly goals and can share his progress with a mentor. An administrator manages users, categories, announcements and reported content.

Course project: SWE 363, Team 15, Section 02, KFUPM. This repository holds the work of Phase 4 (front-end), Phase 5 (back-end), Phase 6 (deployment) and Phase 7 (demo video and final report).

**Live site:** https://waqtuk-app.onrender.com (API: https://waqtuk.onrender.com/api). The free back-end sleeps when idle, so the first request can take 30 to 50 seconds. Demo accounts are in [docs/DEMO_ACCOUNTS.md](docs/DEMO_ACCOUNTS.md).

## Features

**Student**

- **Dashboard:** total time, comparison with the previous period, time by category and goal progress for a day, a week or a month.
- **Activities:** add, edit, delete, search and filter activities. Overlapping and future activities are rejected.
- **Calendar:** a month grid with a day panel and activity details.
- **Reports:** totals, shares and weekly goals for any date range, with a print (PDF) export.
- **Goals:** weekly targets per category ("at least" or "at most") with progress and a status.
- **Categories:** default categories and the student's own.
- **Sharing:** send a request to a mentor, then cancel or revoke it.
- **Feedback:** read a mentor's feedback and report a feedback item.
- **Profile and announcements.**

**Mentor:** accept, decline or end sharing requests; view the shared student's goals and activities inside the approved dates only; give feedback; announcements and profile.

**Administrator:** usage numbers for a date range, user management (search, filter, edit, suspend and reactivate), default categories, moderation of reported content and announcements.

## Technology

| Part | Technology |
| --- | --- |
| Front-end | React 19, React Router 6, Vite 8, plain CSS with design tokens (light and dark mode) |
| Back-end | Node.js, Express 4, Mongoose 8, MongoDB |
| Hosting | MongoDB Atlas (free cluster) for the database, Render for the back-end (Web Service) and the front-end (Static Site) |
| Tests | REST Client files for every endpoint, helper unit tests, contract and page check scripts |

## Phases

### Phase 4: front-end

22 React pages for the student, mentor and administrator, a shared UI kit (buttons, tables, dialogs, charts), light and dark themes, and form validation with exact error messages. The pages read mock data from JSON files in `src/data/` through a data layer built from pure actions and selectors. The team split the work into four feature slices with one owner per file:

| Dev | Member | Slice |
| --- | --- | --- |
| Dev 1 | Hammad Albalawi (team leader) | Activities, Dashboard, Calendar, Reports, Administration dashboard |
| Dev 2 | Fahad Altuwayjiri | Categories, announcements and profile |
| Dev 3 | Abdallah Al-Mogbel | Goals, feedback, moderation and mentor views |
| Dev 4 | Saeed Ibrahim Alorayj | Accounts, sharing, login and the project skeleton |

### Phase 5: back-end

A REST API with Express, Mongoose and MongoDB, written by the same four slices from a frozen starter kit (models, shared helpers, sign-in middleware, seed script), so the slices did not depend on each other. Each slice has its own validator with the Phase 4 error messages, its own routes, a REST Client test file and an API document. The pages of each slice now call the API through `src/api/` instead of reading the mock data.

| Slice | Endpoints | Document |
| --- | --- | --- |
| Activities and reports (Dev 1) | `/api/activities`, `/api/dashboard`, `/api/reports`, `/api/admin/usage` | [docs/api-activity.md](docs/api-activity.md) |
| Categories, announcements, profile (Dev 2) | `/api/categories`, `/api/admin/categories`, `/api/announcements`, `/api/admin/announcements`, `/api/me` | [docs/api-catalog.md](docs/api-catalog.md) |
| Goals, feedback, moderation, mentor views (Dev 3) | `/api/goals`, `/api/feedback`, `/api/mentor/shared`, `/api/mentor/goals`, `/api/admin/reports` | [docs/api-goals.md](docs/api-goals.md) |
| Accounts and sharing (Dev 4) | `/api/auth`, `/api/sharing`, `/api/mentor/requests`, `/api/admin/users` | [docs/api-accounts.md](docs/api-accounts.md) |

Read-only lists for every page (kit routes): `GET /api/lookups/categories`, `GET /api/lookups/users`, `GET /api/lookups/shared-students`.

Every error is `{ "error": "message" }`. Status codes: 200, 201, 204, 400 (validation), 401 (not signed in), 403 (not allowed or suspended), 404 (not found).

### Phase 6: deployment

The application runs on the internet: the database on MongoDB Atlas, the back-end and the front-end on Render. The front-end reads the API address from the build setting `VITE_API_URL`, and the back-end only accepts calls from the front-end site (`CLIENT_ORIGIN`). Passwords are stored as salted scrypt hashes. The team also tested the live site, wrote down its limits and recorded a short demo video.

| Topic | Owner | Document |
| --- | --- | --- |
| Deployment: services, settings, seed data, updates, problems | Dev 1 | [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) |
| Security, configuration and performance | Dev 2 | [docs/SECURITY.md](docs/SECURITY.md) |
| Test report (desktop and two phones) | Dev 3 | [docs/TEST_REPORT.md](docs/TEST_REPORT.md) |
| Known issues and their status | Dev 3 | [docs/KNOWN_ISSUES.md](docs/KNOWN_ISSUES.md) |
| Demo accounts | Dev 4 | [docs/DEMO_ACCOUNTS.md](docs/DEMO_ACCOUNTS.md) |
| Short demo video | Dev 3 | [ShortDemoVideo/](ShortDemoVideo/) |

### Phase 7: demo video and final report

The last milestone presents the finished project: a demo video of the live site and a final report.

| Deliverable | Where |
| --- | --- |
| Demo video (YouTube, unlisted) | https://youtu.be/TfaMI9z86FI |
| Final report (PDF and Word) | [docs/report/Waqtuk_Final_Report.pdf](docs/report/Waqtuk_Final_Report.pdf), [docs/report/Waqtuk_Final_Report.docx](docs/report/Waqtuk_Final_Report.docx) |
| Report sources, one file per member and section | [docs/report/](docs/report/) |

The report covers the project overview, technologies and tools, GUI screenshots, source code highlights, open-source reuse, learnings and reflections and the team time-sheet.

## Requirements

- Node.js 20.19 or newer (or 22.12 or newer)
- MongoDB, either a local instance or a MongoDB Atlas cluster

## Run it

Back-end (port 8080):

```bash
cd server
npm install
npm run seed      # fills MongoDB from src/data/*.json (run it again to reset the data)
npm start         # http://localhost:8080
```

Check it: open http://localhost:8080/api/health, the answer is `{"ok":true}`.

Front-end (port 5173), in a second terminal, from the repository root:

```bash
npm install
npm run dev       # http://localhost:5173
```

## Environment variables

All are optional for local work. On the live site they are set in the Render dashboard (see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)).

| Name | Default | Meaning |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/waqtuk` | MongoDB connection string |
| `PORT` | `8080` | Port of the server |
| `CLIENT_ORIGIN` | not set (every site is allowed) | Address of the front-end. When set, only that site may call the API from a browser |
| `VITE_API_URL` (front-end build) | `http://localhost:8080/api` | Address of the API, read when the front-end is built |

To use Atlas: copy `server/.env.example` to `server/.env`, put your own connection string in it, and run `npm run start:env` (it uses Node's `--env-file` flag). `.env` is ignored by Git. Never commit or share a connection string.

## Demo accounts (mock data)

More accounts and notes: [docs/DEMO_ACCOUNTS.md](docs/DEMO_ACCOUNTS.md).

| Role | Email | Password |
| --- | --- | --- |
| Student | student@example.com | Password1 |
| Mentor | mentor@example.com | Password1 |
| Administrator | admin@example.com | Password1 |

## How requests are authenticated

`POST /api/auth/login` returns the user. The front-end sends the user's id in the header `X-User-Id` on every other request. This follows the course material and is not production security: anyone who knows an id can send it. Passwords are stored as salted scrypt hashes (`server/shared/password.js`); the readable demo password stays only in the mock data file `src/data/users.json`. A real deployment would add signed tokens or sessions.

## Scripts

| Where | Command | What it does |
| --- | --- | --- |
| root | `npm run dev` | starts the front-end with Vite |
| root | `npm run build` | builds the front-end into `dist/` |
| root | `npm run preview` | serves the built front-end |
| root | `npm run check:contracts` | checks the exports, routes, providers, data shapes and page rendering |
| `server/` | `npm start` | starts the API |
| `server/` | `npm run seed` | loads the seed data into MongoDB |
| `server/` | `npm test` | unit tests of the shared helpers |

The `scripts/check-*.mjs` files hold the checks of single features (sharing, mentor pages, administrator users and others).

## Testing

- Each slice has a REST Client file in `server/http/` (`activity.http`, `catalog.http`, `goals.http`, `accounts.http`) that exercises every endpoint and every documented error. Run it from the top on a freshly seeded database.
- `npm test` in `server/` checks the helper functions.
- `npm run check:contracts` and the `scripts/check-*.mjs` files check the front-end.

## Folder structure

```text
server/
  server.js, db.js        server and database connection
  models/                 Mongoose schemas (one per collection)
  routes/                 Express routers (one per slice)
  validators/             input checks and error messages
  middleware/             currentUser, requireRole
  shared/                 helpers shared by all routes (time, stats, goals, access)
  seed/run.js             loads the seed data
  http/                   REST Client test files (one per slice)
  test/                   unit tests of the helpers
src/
  api/                    calls to the back-end (http.js and one file per slice)
  pages/                  student/, mentor/, admin/, auth/
  components/             ui/ and charts/
  context/                auth, theme, toast and the data layer
  utils/                  time, statistics, goals and validators
  data/                   seed JSON files (also loaded by npm run seed)
  styles/                 theme.css (light and dark tokens) and global.css
docs/                     API documents (api-*.md), the Phase 4 agreements, the Phase 6 documents and the Phase 7 report (docs/report/)
ShortDemoVideo/           short demo video of the live site
design/                   design reference
scripts/                  check scripts
AI_USAGE.md               AI usage record of the project (one section per phase)
ai-usage/                 AI usage records of Phase 5 and Phase 6, one file per developer
```

## AI usage

The AI tools used in this project are declared in [AI_USAGE.md](AI_USAGE.md), with one section per phase (Phase 4, Phase 5 and Phase 6). The Phase 5 and Phase 6 records of each developer are also in [ai-usage/](ai-usage/), one file per developer. The signed declarations and the full conversations are submitted through Blackboard.
