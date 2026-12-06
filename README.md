# Waqtuk

Waqtuk is a student time and productivity tracker. A student logs what he did and when, sees where his time went, sets weekly goals and can share his progress with a mentor. An administrator manages users, categories, announcements and reported content.

Course project: SWE 363, Team 15, Section 02, KFUPM. This repository holds the work of Phase 4 (front-end) and Phase 5 (back-end).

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

## Environment variables (back-end)

Both are optional.

| Name | Default | Meaning |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/waqtuk` | MongoDB connection string |
| `PORT` | `8080` | Port of the server |

To use Atlas: copy `server/.env.example` to `server/.env`, put your own connection string in it, and run `npm run start:env` (it uses Node's `--env-file` flag). `.env` is ignored by Git. Never commit or share a connection string.

## Demo accounts (mock data)

| Role | Email | Password |
| --- | --- | --- |
| Student | student@example.com | Password1 |
| Mentor | mentor@example.com | Password1 |
| Administrator | admin@example.com | Password1 |

## How requests are authenticated

`POST /api/auth/login` returns the user. The front-end sends the user's id in the header `X-User-Id` on every other request. Passwords are stored only as salted scrypt hashes (`server/shared/password.js`; details in `docs/api-accounts.md`, section "Passwords"). The id header follows the course material and is not production security: anyone who knows an id can send it. A real deployment would add signed tokens.

## Scripts

| Where | Command | What it does |
| --- | --- | --- |
| root | `npm run dev` | starts the front-end with Vite |
| root | `npm run build` | builds the front-end into `dist/` |
| root | `npm run preview` | serves the built front-end |
| root | `npm run check:contracts` | checks the exports, routes, providers, data shapes and page rendering |
| `server/` | `npm start` | starts the API |
| `server/` | `npm run seed` | loads the seed data into MongoDB |
| `server/` | `npm test` | unit tests of the shared helpers and of password hashing |
| `server/` | `npm run hash-passwords` | one time, for a database seeded before passwords were hashed: replaces plain passwords with hashes |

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
docs/                     API documents (api-*.md) and the Phase 4 agreements
design/                   design reference
scripts/                  check scripts
AI_USAGE.md               AI usage record of the project (sections for Phase 4 and Phase 5)
ai-usage/                 AI usage record of Phase 5, one file per developer
```

## AI usage

The AI tools used in this project are declared in [AI_USAGE.md](AI_USAGE.md), with one section per phase (Phase 4 and Phase 5). The Phase 5 record of each developer is also in [ai-usage/](ai-usage/), one file per developer. The signed declarations and the full conversations are submitted through Blackboard.
