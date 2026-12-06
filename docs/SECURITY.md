# Security, configuration and performance

Owner: Dev 2 (Fahad Altuwayjiri). Phase 6 rubric parts: environment variables and security (10), HTTPS and
security measures (10), performance (10).

This file says what Waqtuk protects and how, what was checked, and what it does not protect yet. "Live" means
checked on the deployed site on 6 Dec 2026: https://waqtuk-app.onrender.com (front-end) and
https://waqtuk.onrender.com/api (back-end). How the site is deployed is in `docs/DEPLOYMENT.md`.

## 1. Summary

| Area | Status |
| --- | --- |
| Secrets in the repository and its whole Git history | None found (section 3) |
| Environment variables | Database address and port come from the host; the front-end API address from a build variable (section 2) |
| Sign-in strength | Course level only: the server trusts the id in `X-User-Id` (section 9) |
| Sign-in on every route | 50 of 52 routes answer 401 without sign-in; only register and login are public (section 4) |
| Roles and ownership | Checked on the server for every route (section 4) |
| Input validation | On the server for every input, with the same messages as the pages (section 4) |
| Passwords in answers | Never sent back (section 4) |
| CORS | Open to every site, also live; a tested fix is proposed (section 5) |
| HTTPS and mixed content | Live: both parts use HTTPS, `http://` redirects, no mixed content on the login page and the student pages (section 6) |
| Production build | Minified, no images, no source maps, no development tools; it does contain the mock seed data (section 7) |
| Package vulnerabilities | Server: none. Front-end: one router advisory, not reachable in our use (section 8) |

## 2. Environment variables

Values are set in the Render dashboard, never in a file in Git. Only the names are written here.

| Name | Used by | Secret | Default when not set | Notes |
| --- | --- | --- | --- | --- |
| `MONGODB_URI` | back-end (`server/db.js`) | yes | `mongodb://127.0.0.1:27017/waqtuk` (local MongoDB) | The Atlas connection string. Only the leader has it. |
| `PORT` | back-end (`server/server.js`) | no | `8080` | Render sets it. |
| `VITE_API_URL` | front-end build (`src/api/http.js`) | no | `http://localhost:8080/api` | Written into the built JavaScript, so it must never hold a secret. Live it is `https://waqtuk.onrender.com/api`. |
| `CLIENT_ORIGIN` | back-end (proposed, section 5) | no | every site allowed, as today | Not used by the code yet. |

The list in `docs/DEPLOYMENT.md` was compared with the code (every `process.env` and `import.meta.env`): the three
variables it names are the only ones the code reads, so it is complete. `import.meta.env.DEV` is set by Vite itself.

## 3. Repository audit (6 Dec 2026, main `c55438d`)

What was searched, in every tracked file and in all 285 commits of all branches (`git grep` on each commit):
MongoDB addresses with a user name and password, Atlas host names, AWS, Google, OpenAI, Anthropic, GitHub, Slack and Render key
formats, and private keys. Bearer tokens and `api_key`, `secret` or `token` set to a long value were searched on
5 Dec 2026 (259 commits).

| Check | Result |
| --- | --- |
| Keys, tokens or a real database address in current files | none |
| The same in any commit of the history | none |
| `.env` files ever committed | only `server/.env.example` (the starter kit's), which holds the local default and `[REDACTED]` |
| Database addresses in files | only the local default `mongodb://127.0.0.1:27017/waqtuk` (README, `DEPLOYMENT.md`, `.env.example`, `db.js`) |
| Passwords in files | only the seed demo password of the mock accounts (listed in `docs/DEPLOYMENT.md`) |
| `.gitignore` | ignores `node_modules`, `dist` and `.env`. It no longer ignores `.env.*` and `*.log` (the Phase 4 file did), so a file such as `server/.env.local` or `.env.production` would not be ignored. Proposed to the leader: add `.env.*`, `!.env.example` and `*.log` back. |

If a secret is ever shown anywhere (a file, a commit, a chat, a screenshot), it is changed at once in the host
and in MongoDB Atlas; removing it from Git is not enough.

## 4. What the back-end protects

- **Sign-in on every route.** The kit's `currentUser` middleware reads the `X-User-Id` header and answers
  `401 Sign in required.` when it is missing or unknown, and `403 This account is suspended.` for a suspended account.
  Checked locally on 5 Dec 2026 by calling all 52 routes without the header: 50 answered 401; the two public ones are
  `POST /api/auth/register` and `POST /api/auth/login`. Live, six of the routes were called without sign-in
  (me, activities, categories, goals, sharing and the administrator's users): all answered 401.
- **Roles.** `requireRole` answers `403 You are not allowed to do this.` for the wrong role, on every student,
  mentor and administrator route.
- **Ownership.** A student's records are always looked up with his own id from the signed-in user
  (`{ id, studentId: req.user.id }`), never from the request body, so another student's record answers 404.
  Mentors read a student's data only through an accepted sharing request, inside its dates and goals
  (`server/shared/access.js`).
- **Validation.** Every input is checked on the server (`server/validators/`), even when the page checked it:
  required fields, trimmed text, real dates, numbers in range and values from a fixed list. The Mongoose schemas are
  a second check. Fields that a user must not change (role, status, owner) are taken from the server, never copied
  from the body.
- **Passwords are never sent back.** Login, register, the administrator's user list and `/api/me` remove the
  `password` field before answering.
- **Errors do not leak details.** Known errors answer `{ "error": "message" }`; unexpected ones answer 400 with the
  error text and no stack trace. Live, a request with broken JSON answers a plain "Bad Request" page without a
  stack trace.
- **No sign-in without a password on the login page.** The two preview buttons are shown only in development; their
  text is not in the live JavaScript.

## 5. CORS

Today `server/server.js` uses `app.use(cors())`, so every site gets `Access-Control-Allow-Origin: *`, and every
answer carries `X-Powered-By: Express`. The live back-end does the same: a request with the origin
`https://evil.example` was allowed, for a normal request and for the preflight of a `PUT` with `X-User-Id`.

Proposed to the leader (the file is a kit file), replacing that one line:

```js
app.disable("x-powered-by");
const clientOrigin = process.env.CLIENT_ORIGIN;
app.use(cors(clientOrigin ? { origin: clientOrigin.split(",").map(o => o.trim()) } : {}));
```

Tested on a copy of the server before proposing it:

| `CLIENT_ORIGIN` | Front-end origin | Another site | `X-User-Id` in the preflight |
| --- | --- | --- | --- |
| not set (local work) | allowed (`*`, as today) | allowed (as today) | allowed |
| `https://waqtuk.example` | allowed | blocked (no `Access-Control-Allow-Origin`) | allowed |

`X-Powered-By` is gone in both cases. CORS only stops other web pages from reading answers in a browser; it does
not stop a script outside a browser. Sign-in and the server checks of section 4 are what protect the data.

To use it, the leader sets `CLIENT_ORIGIN` to `https://waqtuk-app.onrender.com` (no slash at the end) on the back-end
service and deploys it. Local work does not change.

Status on 6 Dec 2026: recommended, not applied (`server/server.js` on `main` still has `app.use(cors())`).

## 6. HTTPS and mixed content (live, 6 Dec 2026)

| Check | Result |
| --- | --- |
| Front-end and back-end over HTTPS | yes, both |
| `http://` addresses | both answer 301 to the `https://` address |
| API address in the live JavaScript | `https://waqtuk.onrender.com/api`, and no `localhost` address |
| Mixed content on the login page | none: every file is loaded over HTTPS and the browser console is empty |
| Mixed content on the nine signed-in student pages | none: no file or API call used `http://`, and the console shows no mixed-content warning. The mentor and administrator pages were not opened; they use the same API address |
| Opening `/reports`, `/activities` and `/admin/users` directly | 200, the application page |
| Headers of the front-end | `Strict-Transport-Security` and `X-Content-Type-Options: nosniff` (added by the host); no Content-Security-Policy |
| Headers of the API | no `Strict-Transport-Security`; `X-Powered-By: Express` is shown (section 5) |

## 7. Production build and performance

`npm run build` on 6 Dec 2026 (main `c55438d`):

| File | Size | Gzip |
| --- | --- | --- |
| `dist/assets/index-*.js` | 419 kB | 120 kB |
| `dist/assets/index-*.css` | 53 kB | 8.5 kB |
| `dist/index.html` | 0.7 kB | 0.4 kB |

- The JavaScript and CSS are minified by Vite (the CSS is one line).
- There are no images in the project (icons are inline SVG), so nothing needs compressing.
- No source maps are published, and the development tools and the `/components` page are left out of the build.
- The mock seed data (`src/data/*.json`) is inside the live JavaScript, because `src/context/DataContext.jsx` still
  imports it from Phase 4. This includes the ten demo accounts with their demo password, and the page copies data to
  `localStorage`. It is mock data that is also in this repository, so no real secret is shown, but real accounts must
  never be put in these files. Removing the imports would also make the download smaller.
- The font comes from Google Fonts over HTTPS with `display=swap`, so text shows before the font loads.

Live speed on 6 Dec 2026, from one laptop in one place, with the back-end awake:

| What | Time |
| --- | --- |
| Login page, page loaded (browser, files already in its cache) | 0.27 s |
| `index.html` (5 requests) | 0.34 to 0.56 s |
| JavaScript file, 121 kB compressed (5 requests) | 0.47 to 0.72 s |
| API health check (5 requests) | 0.37 to 0.41 s |
| Dashboard, opened directly, until its data arrived (3 times) | 0.90 to 1.22 s |
| Activities, the same | 0.88 to 1.06 s |
| Reports, the same | 0.81 to 1.21 s |

The three pages were opened signed in as the demo student, with the files already in the browser cache. A first visit
also downloads the JavaScript and CSS files. The first request after the back-end slept was not measured here; `docs/DEPLOYMENT.md` gives about half a minute.
The host sends the files with `max-age=0`, so the browser asks again on each visit and gets a short "not changed" answer.

Possible improvement, not needed now: load each page's code only when it is opened (`React.lazy`), which would
make the first download smaller than 120 kB.

## 8. Package vulnerabilities (`npm audit`, 6 Dec 2026)

- **Server:** 0 vulnerabilities.
- **Front-end:** `react-router-dom` 6.30.6 has advisories (open redirect in links and `useNavigate`, a
  server-rendering issue, and slow matching of crafted paths). The fix is version 7, a major upgrade, while the
  course and our agreements use version 6. In Waqtuk no navigation target comes from user input or from the URL and
  there is no server rendering, so the first two do not apply; a crafted path could only slow down the browser tab
  that opens it. Recommended after the course: upgrade to React Router 7.

## 9. Known limits

- **Sign-in is not production security.** The server trusts the id that the browser sends in `X-User-Id`, and does not
  check a password or a token after login. The ids of the demo accounts are in this public project, so anyone can call
  the API as any of them, also as the administrator. Hiding the preview buttons does not change this. It follows what
  the course chapters teach.
- **Plain passwords.** Passwords are stored and compared as plain text, also for accounts registered on the live site.
  Nobody should register there with a password he uses anywhere else.
- **Demo data.** Anyone with the demo password can sign in and change the data. The leader can load the seed again.
- **Database open to every address.** The Atlas network list allows `0.0.0.0/0`, because the free host has no fixed
  address. Only the user name and password in `MONGODB_URI` protect the database.
- **CORS is open** until the change of section 5 is applied.
- **No limit on repeated attempts.** Login and the other routes can be called many times in a row.
- **Sleeping host.** The first request after a pause is slow (see `docs/KNOWN_ISSUES.md`).

## 10. What a real deployment would add

1. Hashed passwords (for example bcrypt) and signed tokens or sessions instead of the `X-User-Id` header.
2. A limit on login attempts and on requests per minute.
3. Security headers (for example with helmet): Content-Security-Policy, HSTS, `X-Content-Type-Options`.
4. A database user with only the rights the app needs, and MongoDB Atlas access limited to the host's addresses.
5. Logs and alerts for failed sign-ins and server errors, without personal data in the logs.
6. Regular `npm audit` and package updates (React Router 7).
