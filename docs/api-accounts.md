# Accounts API: sign-in, sharing requests and user management

Owner: Dev 4 (Saeed Ibrahim Alorayj). Code: `server/routes/accounts.js`, checks: `server/validators/account.js`,
tests: `server/http/accounts.http` (VS Code REST Client, run top to bottom after `npm run seed`).

- Base address: `http://localhost:8080/api`. Bodies and answers are JSON.
- `/api/auth/*` is public. Every other request sends the signed-in user's id in the header `X-User-Id`
  (`s1` student, `m1` mentor, `a1` admin; `s5` is the suspended student).
- An error is always `{ "error": "exact message" }`, the same texts as the Phase 4 pages
  (`src/utils/validators/account.js`).
- Records have the Phase 4 fields; `_id`, `__v` and a user's `password` are never sent.
- "Today" is `2026-11-07`. The examples below are the answers of `accounts.http` on a fresh seed.
  New ids (`s-…`, `m-…`, `r-…`) are random, so yours will differ.

## Errors shared by every endpoint except `/api/auth/*`

| Status | Body | When |
| --- | --- | --- |
| 401 | `{ "error": "Sign in required." }` | `X-User-Id` missing or unknown |
| 403 | `{ "error": "This account is suspended." }` | the user is suspended (`s5`) |
| 403 | `{ "error": "You are not allowed to do this." }` | wrong role for the route |
| 404 | `{ "error": "Not found." }` | the id in the path does not exist, or the record is not the caller's |

The tables below list only the other errors of each endpoint.

## Request statuses

A sharing request moves only along these arrows. Any other click answers
`400 { "error": "This request is no longer available. It was cancelled or replaced by the student." }`.

| From | Action | Who | To |
| --- | --- | --- | --- |
| pending | cancel | student | cancelled |
| pending | accept | mentor | accepted |
| pending | decline | mentor | declined |
| accepted | revoke | student | revoked |
| accepted | end | mentor | ended |
| pending / accepted | suspend either user | admin | cancelled / revoked |

Every change sets `decidedOn` to today. Only an `accepted` request gives the mentor access
(the kit's `shared/access.js`, used by the mentor views of Dev 3).

---

## Sign-in (public)

### POST /api/auth/register

Creates a student or a mentor account. `role` may be left out (student). The name is trimmed and the
email is saved trimmed and in lower case. A student's `mentorName` (the name mentors see) starts as his name.

Body:

    {
      "role": "student",
      "name": "Student G",
      "email": "student.g@example.com",
      "password": "Password1",
      "confirmPassword": "Password1"
    }

Success `201`:

    { "user": { "id": "s-mxgchf", "name": "Student G", "mentorName": "Student G", "email": "student.g@example.com", "role": "student", "status": "active" } }

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Name and a valid email are required." }` (missing name, missing or invalid email) |
| 400 | `{ "error": "Choose Student or Academic Mentor." }` (any other role, `admin` included) |
| 400 | `{ "error": "This email is already registered." }` (any case) |
| 400 | `{ "error": "Password must be at least 8 characters." }` (missing or shorter than 8) |
| 400 | `{ "error": "Passwords do not match." }` |

### POST /api/auth/login

Checks the email (any case, spaces ignored) and the password against the stored salted hash (see
"Passwords" below). The front-end keeps `user.id` and sends it as `X-User-Id` afterwards.

Body: `{ "email": "student@example.com", "password": "Password1" }`

Success `200`:

    { "user": { "id": "s1", "name": "Hammad Albalawi", "mentorName": "Student A", "email": "student@example.com", "role": "student", "status": "active" } }

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Email and password are required." }` |
| 401 | `{ "error": "Invalid email or password." }` (unknown email or wrong password: the same answer, so nobody can test which emails exist) |
| 403 | `{ "error": "Your account is suspended. Contact an administrator." }` (right password, suspended account) |

---

## Student sharing (role: student)

### GET /api/sharing

The student's own requests, newest first.

Request: `GET /api/sharing` with `X-User-Id: s1`

Success `200`:

    [
      { "id": "r2", "studentId": "s1", "mentorId": "m2", "from": "2026-11-02", "to": "2026-11-08", "scope": ["summary", "reports"], "goalIds": ["g1"], "status": "pending", "decidedOn": "" },
      { "id": "r1", "studentId": "s1", "mentorId": "m1", "from": "2026-11-02", "to": "2026-11-08", "scope": ["summary", "reports"], "goalIds": ["g1"], "status": "accepted", "decidedOn": "" }
    ]

The mentor names for the form and the list come from the kit's `GET /api/lookups/users`.

### POST /api/sharing

Sends a pending request. `from` and `to` are inclusive days. `scope` holds `"summary"` and/or `"reports"`;
`goalIds` holds goals of the student from the week that contains `from`. At least one of the two lists must
not be empty. `studentId` and `status` in the body are ignored.

Body:

    { "mentorId": "m3", "from": "2026-11-02", "to": "2026-11-08", "scope": ["summary"], "goalIds": ["g1"] }

Success `201`:

    { "id": "r-az192n", "studentId": "s1", "mentorId": "m3", "from": "2026-11-02", "to": "2026-11-08", "scope": ["summary"], "goalIds": ["g1"], "status": "pending", "decidedOn": "" }

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Choose an active academic mentor." }` (unknown id, not a mentor, or suspended) |
| 400 | `{ "error": "Enter valid start and end dates." }` (missing or not a real `YYYY-MM-DD` day) |
| 400 | `{ "error": "Invalid request: end date must be on or after the start date." }` |
| 400 | `{ "error": "Choose valid information and goals to share." }` (`scope` or `goalIds` not a list, unknown scope) |
| 400 | `{ "error": "Choose your own goals from the week of the start date." }` |
| 400 | `{ "error": "Choose information or at least one goal to share." }` |
| 400 | `{ "error": "A pending or accepted request already exists for this mentor." }` |

To change what is shared, the student cancels or revokes and sends a new request.

### PUT /api/sharing/:id/cancel

Cancels one of the student's pending requests. No body.

Request: `PUT /api/sharing/r-az192n/cancel` with `X-User-Id: s1`

Success `200`:

    { "id": "r-az192n", "studentId": "s1", "mentorId": "m3", "from": "2026-11-02", "to": "2026-11-08", "scope": ["summary"], "goalIds": ["g1"], "status": "cancelled", "decidedOn": "2026-11-07" }

| Status | Body |
| --- | --- |
| 400 | `{ "error": "This request is no longer available. It was cancelled or replaced by the student." }` (not pending any more) |
| 404 | `{ "error": "Not found." }` (missing, or another student's request) |

### PUT /api/sharing/:id/revoke

Withdraws an accepted request: the mentor loses access at once. No body.

Request: `PUT /api/sharing/r1/revoke` with `X-User-Id: s1`

Success `200`:

    { "id": "r1", "studentId": "s1", "mentorId": "m1", "from": "2026-11-02", "to": "2026-11-08", "scope": ["summary", "reports"], "goalIds": ["g1"], "status": "revoked", "decidedOn": "2026-11-07" }

Errors: the same as cancel (400 when the request is not accepted).

---

## Mentor requests (role: mentor)

### GET /api/mentor/requests

Every request addressed to the mentor, oldest first, each with the student's id and the name mentors see.
The student's real name, email and password are never sent.

A pending or accepted request also has `goals`: the goals it shares, each with its category name, week,
target and direction (no progress and no activities), so the mentor knows what he is accepting. Any other
request has `"goals": []`.

Request: `GET /api/mentor/requests` with `X-User-Id: m1`

Success `200` (shortened):

    [
      { "id": "r1", "studentId": "s1", "mentorId": "m1", "from": "2026-11-02", "to": "2026-11-08", "scope": ["summary", "reports"], "goalIds": ["g1"], "status": "accepted", "decidedOn": "", "student": { "id": "s1", "mentorName": "Student A" }, "goals": [{ "id": "g1", "categoryId": "cat-study", "categoryName": "Study", "weekStart": "2026-11-02", "targetMinutes": 600, "direction": "atLeast" }] },
      ...
      { "id": "r5", "studentId": "s5", "mentorId": "m1", "from": "2026-11-02", "to": "2026-11-08", "scope": ["reports"], "goalIds": [], "status": "declined", "decidedOn": "2026-10-24", "student": { "id": "s5", "mentorName": "Student E" }, "goals": [] },
      ...
    ]

### PUT /api/mentor/requests/:id/accept

Accepts a pending request addressed to the mentor. Because accepting gives access, the request is checked
again: the student must still be active, the shared goals must still exist in that week, and no other
pending or accepted request of the same pair may exist. No body.

Request: `PUT /api/mentor/requests/r6/accept` with `X-User-Id: m1`

Success `200`:

    { "id": "r6", "studentId": "s4", "mentorId": "m1", "from": "2026-11-02", "to": "2026-11-08", "scope": ["summary"], "goalIds": [], "status": "accepted", "decidedOn": "2026-11-07" }

| Status | Body |
| --- | --- |
| 400 | `{ "error": "This request is no longer available. It was cancelled or replaced by the student." }` (not pending, or failed the check above) |
| 404 | `{ "error": "Not found." }` (missing, or addressed to another mentor) |

### PUT /api/mentor/requests/:id/decline

Declines a pending request. Same errors as accept.

Success `200` for `r7`: `{ "id": "r7", ..., "status": "declined", "decidedOn": "2026-11-07" }`

### PUT /api/mentor/requests/:id/end

Ends an accepted request: the mentor stops seeing the student. Same errors (400 when not accepted).

Success `200` for `r4`: `{ "id": "r4", ..., "status": "ended", "decidedOn": "2026-11-07" }`

---

## User management (role: admin)

### GET /api/admin/users

Every student and mentor (administrators are not listed), in seed order. Optional query:

| Query | Values | Meaning |
| --- | --- | --- |
| `search` | any text | part of the name or the email, any case |
| `role` | `all` (default), `student`, `mentor` | |
| `status` | `all` (default), `active`, `suspended` | |

Request: `GET /api/admin/users?status=suspended` with `X-User-Id: a1`

Success `200`:

    [
      { "id": "s5", "name": "Student E", "mentorName": "Student E", "email": "student.e@example.com", "role": "student", "status": "suspended" }
    ]

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Choose Student or Academic Mentor." }` (unknown `role`) |
| 400 | `{ "error": "Choose Active or Suspended." }` (unknown `status`) |

### PUT /api/admin/users/:id

Edits a student's or a mentor's name and email. A field that is not sent keeps its value; `role`,
`status` and `password` in the body are ignored.

Body: `{ "name": "Student B2", "email": "student.b2@example.com" }` on `PUT /api/admin/users/s2`

Success `200`:

    { "id": "s2", "name": "Student B2", "mentorName": "Student B", "email": "student.b2@example.com", "role": "student", "status": "active" }

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Name is required." }` |
| 400 | `{ "error": "Enter a valid email address." }` |
| 400 | `{ "error": "Duplicate email: another account uses this email." }` |
| 403 | `{ "error": "You do not have permission to perform this action." }` (the account is an administrator) |
| 404 | `{ "error": "Not found." }` |

### PUT /api/admin/users/:id/status

Suspends or reactivates a student or a mentor. A reason is required. Suspending also changes the user's
sharing requests, as the student or as the mentor of the request: `pending` becomes `cancelled` and
`accepted` becomes `revoked` (with `decidedOn` today). Reactivating does not bring them back: sharing needs
a new request and a new acceptance. A suspended user cannot log in and every call with his id answers 403.

Body: `{ "status": "suspended", "reason": "Repeated policy violations." }` on `PUT /api/admin/users/s1/status`

Success `200`:

    { "id": "s1", "name": "Hammad Albalawi", "mentorName": "Student A", "email": "student@example.com", "role": "student", "status": "suspended" }

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Choose Active or Suspended." }` |
| 400 | `{ "error": "Invalid status change: this account is already suspended." }` |
| 400 | `{ "error": "Invalid status change: this account is already active." }` |
| 400 | `{ "error": "Reason is required." }` |
| 403 | `{ "error": "You do not have permission to perform this action." }` (the account is an administrator) |
| 404 | `{ "error": "Not found." }` |

The kit's `User` model has no field for the reason, so the server checks it but does not store it.

---

## Passwords

Passwords are never stored as plain text. `server/shared/password.js` hashes each password with scrypt
(Node's own `crypto` module) and a new random 16-byte salt, and stores `scrypt$<salt>$<hash>`. Login
hashes the given password with the stored salt and compares the two in constant time.

- `POST /api/auth/register` stores only the hash.
- The `User` model hashes a plain password on save, so `npm run seed` stores hashes while
  `src/data/users.json` keeps the demo password `Password1` readable for the README.
- A database seeded before this change still has plain values. `npm run hash-passwords` (in `server/`,
  with the same `MONGODB_URI` as the seed) replaces them with hashes and changes nothing else. Until it
  runs, a user with a plain value who signs in with the right password has it replaced by its hash.
- `npm test` in `server/` checks the hashing, the verification and the model hook.

## Known limits

The signed-in user is the id the browser sends in `X-User-Id`. This follows what the course chapters
teach and is not production security; a real deployment would use signed tokens. Every request in this document runs from `accounts.http`;
no Postman or cURL request was needed.
