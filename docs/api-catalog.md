# Catalog API: categories, announcements and profile

Owner: Dev 2 (Fahad Altuwayjiri). Code: `server/routes/catalog.js`, checks: `server/validators/category.js`,
tests: `server/http/catalog.http` (VS Code REST Client, run top to bottom after `npm run seed`).

- Base address: `http://localhost:8080/api`. Bodies and answers are JSON.
- Every request sends the signed-in user's id in the header `X-User-Id` (`s1` student, `m1` mentor, `a1` admin).
- An error is always `{ "error": "exact message" }`, the same texts as the Phase 4 pages.
- Records have the Phase 4 fields; `_id`, `__v` and a user's `password` are never sent.
- "Today" is `2026-11-07`. The examples below are real answers from `catalog.http` on a fresh seed.

## Errors shared by every endpoint

| Status | Body | When |
| --- | --- | --- |
| 401 | `{ "error": "Sign in required." }` | `X-User-Id` missing or unknown |
| 403 | `{ "error": "This account is suspended." }` | the user is suspended (`s5`) |
| 403 | `{ "error": "You are not allowed to do this." }` | wrong role for the route |
| 404 | `{ "error": "Not found." }` | the id in the path does not exist |

The tables below list only the other errors of each endpoint.

---

## Student categories (role: student)

### GET /api/categories

The categories the student can choose: active default categories in seed order, then his own.
An inactive default category (Commute in the seed) is not listed.

Request: `GET /api/categories` with `X-User-Id: s1`

Success `200` (shortened):

    [
      { "id": "cat-study", "name": "Study", "color": "#5B6CF0", "type": "default", "active": true, "ownerId": null },
      { "id": "cat-work", "name": "Work", "color": "#F2B84B", "type": "default", "active": true, "ownerId": null },
      ...
      { "id": "cat-reading", "name": "Reading", "color": "#8FB3D9", "type": "custom", "active": true, "ownerId": "s1" }
    ]

### POST /api/categories

Adds a category of the student's own. The name is trimmed; `ownerId` is the caller, never taken from the body.

Body: `{ "name": "  Music  " }`

Success `201`:

    { "id": "c-qjft9f", "name": "Music", "color": "#F29E6D", "type": "custom", "active": true, "ownerId": "s1" }

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Category name is required." }` (missing or blank name) |
| 400 | `{ "error": "A category with this name already exists." }` (same name as one of his own or a default, any case) |

### PUT /api/categories/:id

Renames one of the student's own categories.

Request: `PUT /api/categories/c-qjft9f` with body `{ "name": "Songs" }`

Success `200`:

    { "id": "c-qjft9f", "name": "Songs", "color": "#F29E6D", "type": "custom", "active": true, "ownerId": "s1" }

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Category name is required." }` |
| 400 | `{ "error": "A category with this name already exists." }` |
| 403 | `{ "error": "You are not allowed to do this." }` (a default category or another student's) |
| 404 | `{ "error": "Not found." }` |

### GET /api/categories/:id/usage

How many of the student's activities and goals use the category, for the delete dialog.
Works for a default category or one of his own.

Request: `GET /api/categories/cat-reading/usage`

Success `200`:

    { "activities": 4, "goals": 1 }

| Status | Body |
| --- | --- |
| 404 | `{ "error": "Not found." }` (missing, or another student's category) |

### DELETE /api/categories/:id

Deletes one of the student's own categories. If activities or goals use it, the query `reassignTo` is
required: they move to that category first (`updateMany` on activities and goals), then the category is deleted.

Request: `DELETE /api/categories/cat-reading?reassignTo=cat-work`

Success `204` (no body). Reading's 4 activities and 1 goal now use Work.

| Status | Body |
| --- | --- |
| 400 | `{ "error": "This category is still used by 4 activities and 1 goal. Reassign them to continue." }` (used and no `reassignTo`; the numbers are the real counts) |
| 400 | `{ "error": "Choose another category to reassign to." }` (target missing, inactive, the same category, or not his) |
| 400 | `{ "error": "A goal for this category and week already exists." }` (a moved goal would give the target two goals in one week) |
| 403 | `{ "error": "You are not allowed to do this." }` (a default category or another student's) |
| 404 | `{ "error": "Not found." }` |

---

## Default categories (role: admin)

### GET /api/admin/categories

Every default category, active or not, in seed order.

Success `200` (shortened):

    [
      { "id": "cat-study", "name": "Study", "color": "#5B6CF0", "type": "default", "active": true, "ownerId": null },
      ...
      { "id": "cat-commute", "name": "Commute", "color": "#9AA0A6", "type": "default", "active": false, "ownerId": null }
    ]

### POST /api/admin/categories

Body: `{ "name": "Volunteering" }`

Success `201`:

    { "id": "c-01ngs0", "name": "Volunteering", "color": "#8FB3D9", "type": "default", "active": true, "ownerId": null }

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Category name is required." }` |
| 400 | `{ "error": "A default category with this name already exists." }` (inactive defaults count too) |

### PUT /api/admin/categories/:id

Request: `PUT /api/admin/categories/c-01ngs0` with body `{ "name": "Volunteer work" }`

Success `200`:

    { "id": "c-01ngs0", "name": "Volunteer work", "color": "#8FB3D9", "type": "default", "active": true, "ownerId": null }

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Category name is required." }` |
| 400 | `{ "error": "A default category with this name already exists." }` |
| 404 | `{ "error": "Not found." }` (missing, or a student's own category) |

### PUT /api/admin/categories/:id/active

Turns a default category on or off. An inactive category disappears from `GET /api/categories`;
activities and goals that already use it keep it.

Request: `PUT /api/admin/categories/cat-study/active` with body `{ "active": false }`

Success `200`:

    { "id": "cat-study", "name": "Study", "color": "#5B6CF0", "type": "default", "active": false, "ownerId": null }

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Active must be true or false." }` (missing, or text such as `"yes"`) |
| 404 | `{ "error": "Not found." }` |

---

## Announcements

### GET /api/announcements (role: student or mentor)

Published announcements for the caller's audience (`students` or `mentors`) or `all`, newest first.
Uses `{ status: "published", audience: { $in: [audience, "all"] } }`.

Request as `s1` (a mentor `m1` gets n4, n5, n6 instead):

    [
      { "id": "n1", "title": "Final exams schedule published", "body": "The final exams schedule is now available ...",
        "audience": "students", "status": "published", "date": "2026-11-05" },
      { "id": "n2", "title": "Library hours extended", "body": "...", "audience": "students", "status": "published", "date": "2026-11-01" },
      { "id": "n3", ... }
    ]

An administrator gets `403` and reads `GET /api/admin/announcements` instead.

### GET /api/admin/announcements (role: admin)

Every announcement (drafts and unpublished ones too), newest first; two of the same day keep their creation order.

Success `200` (shortened): `[{ "id": "n7", "status": "draft", "date": "2026-11-06", ... }, { "id": "n1", ... }, ...]`

### POST /api/admin/announcements (role: admin)

Creates a draft dated today. A `status` in the body is ignored.

Body: `{ "title": "Holiday", "body": "The campus is closed on Sunday.", "audience": "students" }`

Success `201`:

    { "id": "n-865loi", "title": "Holiday", "body": "The campus is closed on Sunday.",
      "audience": "students", "status": "draft", "date": "2026-11-07" }

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Title is required." }` |
| 400 | `{ "error": "Message is required." }` |
| 400 | `{ "error": "Invalid audience: choose Students, Mentors or All users." }` (`audience` not `students`, `mentors` or `all`) |

### PUT /api/admin/announcements/:id (role: admin)

Changes `title`, `body` and `audience`; a field that is not sent keeps its value. The status does not change here.

Request: `PUT /api/admin/announcements/n-865loi` with body `{ "title": "Holiday break" }`

Success `200`: the announcement with `"title": "Holiday break"` and the other fields unchanged.

| Status | Body |
| --- | --- |
| 400 | the same three messages as POST |
| 404 | `{ "error": "Not found." }` |

### PUT /api/admin/announcements/:id/publish (role: admin)

Sets `status` to `published` and `date` to today. Publishing again is allowed and moves the date to today.

Request: `PUT /api/admin/announcements/n-865loi/publish` (no body)

Success `200`:

    { "id": "n-865loi", "title": "Holiday break", "body": "The campus is closed on Sunday.",
      "audience": "students", "status": "published", "date": "2026-11-07" }

After this, `GET /api/announcements` lists it first for a student, but not for a mentor (audience `students`).

| Status | Body |
| --- | --- |
| 404 | `{ "error": "Not found." }` |

### PUT /api/admin/announcements/:id/unpublish (role: admin)

Sets `status` to `unpublished`; the announcement disappears for students and mentors.

Success `200`: the announcement with `"status": "unpublished"`.

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Announcement unavailable: it was removed or changed." }` (it is not published, for example a draft; same rule and text as Phase 4) |
| 404 | `{ "error": "Not found." }` |

---

## Profile (any role)

### GET /api/me

The signed-in user without the password.

Request: `GET /api/me` with `X-User-Id: s1`

Success `200`:

    { "id": "s1", "name": "Hammad Albalawi", "mentorName": "Student A", "email": "student@example.com",
      "role": "student", "status": "active" }

### PUT /api/me

Changes `name` and `email` only; a field that is not sent keeps its value. The name is trimmed and the email
is trimmed and lower-cased. `role`, `status` and `password` in the body are ignored.

Body: `{ "name": "  Hammad Albalawi  ", "email": " Student@Example.com ", "role": "admin" }`

Success `200`: the same user as `GET /api/me` (still a student, email `student@example.com`).

Students and mentors see different texts, as in Phase 4:

| Status | Student | Mentor or admin |
| --- | --- | --- |
| 400 | `Name and email are required.` (blank name or email) | `Name is required.` (blank name) |
| 400 | `Enter a valid email address.` | `Enter a valid email address.` |
| 400 | `This email is already used by another account.` | `Duplicate email: another account uses this email.` |

---

## Notes

- Category order: the seed saves documents in parallel, so MongoDB's natural order changes between seeds.
  The routes sort by `_id`, which follows the seed's file order, so lists always come back in seed order.
- New ids: `c-xxxxxx` for categories and `n-xxxxxx` for announcements (`makeId` from `shared/ids.js`).
- All requests were sent with the VS Code REST Client; nothing needed Postman or cURL.
