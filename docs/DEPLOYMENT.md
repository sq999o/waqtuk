# Deployment

Owner: Dev 1 (Hammad Albalawi). How Waqtuk is deployed, how to update it and how to fix the usual problems. No secret is written in this file: the names of the settings are here, the values are only in the hosting service.

## Live addresses

| Part | Address |
| --- | --- |
| Website (front-end) | https://waqtuk-app.onrender.com |
| API (back-end) | https://waqtuk.onrender.com/api |
| API health check | https://waqtuk.onrender.com/api/health (the answer is `{"ok":true}`) |

Demo accounts (mock data, password `Password1` for all):

| Role | Email |
| --- | --- |
| Student | student@example.com |
| Mentor | mentor@example.com |
| Administrator | admin@example.com |

## What runs where

| Part | Service | Notes |
| --- | --- | --- |
| Database | MongoDB Atlas, free cluster `waqtuk` (M0, 512 MB), AWS Frankfurt | database name `waqtuk` |
| Back-end | Render Web Service `waqtuk`, free plan, Frankfurt | root directory `server`, build `npm install`, start `npm start` |
| Front-end | Render Static Site `waqtuk-app` | build `npm install && npm run build`, publish directory `dist` |

Both Render services build the branch `main` of this repository. The browser talks to the front-end over HTTPS, the front-end calls the API over HTTPS, and the API talks to Atlas.

## Settings (environment variables)

The values are set in the Render dashboard (Environment). They are never written in a file of this repository.

| Name | Where | Meaning |
| --- | --- | --- |
| `MONGODB_URI` | back-end service | connection string of the Atlas database (secret) |
| `PORT` | back-end service | set by Render itself; the server reads it (`8080` is only the default for local work) |
| `CLIENT_ORIGIN` | back-end service | address of the front-end, `https://waqtuk-app.onrender.com` (no slash at the end). When it is set, only that site may call the API from a browser. If it is not set, every site is allowed (local work) |
| `VITE_API_URL` | front-end static site | address of the API, `https://waqtuk.onrender.com/api`. It is read when the front-end is built (`src/api/http.js`) |

If `VITE_API_URL` is not set, the front-end uses `http://localhost:8080/api`, which is what local development needs.

## How it was set up

### 1. Database (MongoDB Atlas)

1. Free cluster `waqtuk` (M0, Frankfurt), without the sample data.
2. A database user with a password (the password is kept only by the owner of the account).
3. Network Access: `0.0.0.0/0` (allow from anywhere), because Render has no fixed address. The database is protected by the user name and password. This is a known limit, see "Known limits".
4. The seed data was loaded once from a development computer (see "Load the seed data").

### 2. Back-end (Render Web Service)

1. New Web Service, repository `sq999o/waqtuk`, branch `main`, region Frankfurt.
2. Root Directory `server`, Build Command `npm install`, Start Command `npm start`, instance type Free.
3. Environment variables: `MONGODB_URI` with the Atlas connection string, and `CLIENT_ORIGIN` with `https://waqtuk-app.onrender.com` (no slash at the end), so that only the front-end may call the API from a browser.
4. After the deploy, https://waqtuk.onrender.com/api/health answers `{"ok":true}`, and the log shows that the five slices were mounted (lookups, activity, catalog, goals, accounts).

### 3. Front-end (Render Static Site)

1. New Static Site, same repository and branch.
2. Build Command `npm install && npm run build`, Publish Directory `dist`.
3. Environment variable `VITE_API_URL` = `https://waqtuk.onrender.com/api`.
4. Rewrite rule (Redirects/Rewrites): source `/*`, destination `/index.html`, action Rewrite. Without it a refreshed page such as `/reports` answers "Not Found", because the pages are routed by the browser, not by the host. (The file `public/_redirects` in the repository is not used by Render; the rule in the dashboard is what works.)

## Load the seed data

Run this on a development computer, never on the host. The seed script reads `src/data/*.json` and **deletes the old documents of every collection before inserting them**, so it also resets the data of the live site.

1. Open a terminal in the `server` folder.
2. Set the connection string only in this terminal window (Windows `cmd`): `set "MONGODB_URI=<the Atlas connection string with the database name waqtuk>"`. Do not write it in a file and do not paste it into any chat or AI tool.
3. Run `npm run seed`. The answer lists every collection, for example `Seeded users.json: 10 records` and `Seeded activities.json: 47 records`.
4. Close the terminal window.

## Update the live site

After a deploy that changes how passwords are stored, run the seed again (see "Load the seed data"): old users have plain-text passwords, which the new back-end rejects, so nobody can sign in until the seed has run.

1. Merge the pull request into `main`.
2. Open the service in Render, tab Deploys. If a new deploy did not start by itself, press Manual Deploy and then Deploy latest commit. (The back-end and the front-end are two services; deploy the one whose code changed.)
3. When the deploy is Live, reload the site with Ctrl+F5.
4. A change of `VITE_API_URL` needs a new deploy of the front-end, because the value is read when the site is built.

## Check that it works

1. Open the API health address: `{"ok":true}`.
2. Open the website and log in as the student: the dashboard shows 34h 00m and "3 of 4 on track" for the week of 2 to 8 November 2026 (on a freshly seeded database).
3. Open `/reports` directly and refresh the page: it opens.
4. Log in as the mentor and as the administrator (the administrator dashboard shows 14, 3, 412, 27 and 5 for 2 to 8 November).

## Problems and fixes

| What you see | Why | What to do |
| --- | --- | --- |
| The first page or the first login takes 30 to 50 seconds | The free back-end sleeps after a period without requests | Wait; the next requests are fast. Open the site a minute before a demo |
| "Not Found" when a page is refreshed or opened from a link | The rewrite rule is missing | Add the rule of step 3.4 |
| "Cannot reach the server." on every page | The API address is wrong or the back-end is down | Check `VITE_API_URL`, redeploy the front-end, open the health address |
| The pages are empty after a long idle time | The back-end was asleep | Reload after the first request answers |
| The back-end log shows `bad auth` or cannot connect to MongoDB | Wrong user or password in `MONGODB_URI`, or the Network Access list is missing `0.0.0.0/0` | Fix the value in Render (Environment) and redeploy; fix the Network Access list in Atlas |
| A new commit did not appear on the site | The deploy did not start | Manual Deploy, Deploy latest commit |

## Known limits

- The free back-end sleeps when idle (see above). It is written in `docs/KNOWN_ISSUES.md` as well.
- The Atlas Network Access list allows every address, because the free Render plan has no fixed address. A production deployment would use a fixed address or a private network.
- Passwords are stored as salted scrypt hashes (`server/shared/password.js`). The seed script hashes the demo password when it loads the users, so the readable `Password1` stays only in `src/data/users.json`. Sign-in is still by the id the browser sends (`X-User-Id`), which follows the course material and is not production security (see the README).
- The two preview buttons of the login page (sign in as mentor or administrator without a password) are shown only in development (`npm run dev`). They are hidden in the build that runs on the live site.

## Local development

See the README: `npm run seed` and `npm start` in `server/`, and `npm run dev` in the repository root. Both use the local MongoDB (`mongodb://127.0.0.1:27017/waqtuk`) when `MONGODB_URI` is not set.
