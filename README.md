# Waqtuk

Student time and productivity tracker (SWE363, Team 15, Section 02). Phase 4 is the React front-end (`src/`). Phase 5 is the back-end (`server/`): Node.js, Express and MongoDB with Mongoose.

## Requirements

- Node.js 20 or newer
- MongoDB, either a local instance or a MongoDB Atlas cluster

## Run the back-end

```bash
cd server
npm install
npm run seed      # fills MongoDB from src/data/*.json (run again to reset the data)
npm start         # http://localhost:8080
```

Check it: open http://localhost:8080/api/health, the answer is `{"ok":true}`.

Run the front-end as in Phase 4 (`npm run dev` in the repository root).

## Environment variables

Both are optional.

| Name | Default | Meaning |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/waqtuk` | MongoDB connection string |
| `PORT` | `8080` | Port of the server |

To use Atlas: copy `server/.env.example` to `server/.env`, put your own connection string in it, and run `npm run start:env` (it uses Node's `--env-file` flag). `.env` is ignored by Git. Never commit or share a connection string.

## Seed accounts (mock data)

| Role | Email | Password |
| --- | --- | --- |
| Student | student@example.com | Password1 |
| Mentor | mentor@example.com | Password1 |
| Administrator | admin@example.com | Password1 |

## How requests are authenticated

`POST /api/auth/login` returns the user. The front-end sends the user's id in the header `X-User-Id` on every other request. This follows the course material and is not production security: passwords are stored as plain text in the mock data and anyone who knows an id can send it. A real deployment would add hashed passwords and signed tokens.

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
  http/                    REST Client test files (one per slice)
  test/                   unit tests of the helpers (npm test)
docs/                     API documentation
src/                      React front-end (src/api = calls to the back-end)
```

## API documentation

Every error is `{ "error": "message" }`. Status codes: 200, 201, 204, 400 (validation), 401 (not signed in), 403 (not allowed or suspended), 404 (not found).

- [Activities, dashboard, reports and usage](docs/api-activity.md)
- [Categories, announcements and profile](docs/api-catalog.md)
- [Goals, feedback, moderation and mentor views](docs/api-goals.md)
- [Accounts and sharing](docs/api-accounts.md)
- Read-only lists (kit): `GET /api/lookups/categories`, `GET /api/lookups/users`, `GET /api/lookups/shared-students`

## Tests

- `npm test` (in `server/`) checks the helper functions.
- Each slice has a REST Client file in `server/http/` that exercises every endpoint and every documented error.

## AI usage

See `AI_USAGE.md`.
