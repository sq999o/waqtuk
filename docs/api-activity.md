# Activity API: activities, dashboard, reports and usage

Owner: Dev 1 (Hammad Albalawi). Code: `server/routes/activity.js`, checks: `server/validators/activity.js`,
tests: `server/http/activity.http` (VS Code REST Client, run top to bottom after `npm run seed`),
front-end calls: `src/api/activity.js`.

- Base address: `http://localhost:8080/api`. Bodies and answers are JSON.
- Every request sends the signed-in user's id in the header `X-User-Id` (`s1` student, `m1` mentor, `a1` admin).
- An error is always `{ "error": "exact message" }`, the same texts as the Phase 4 pages.
- Records have the Phase 4 fields; `_id` and `__v` are never sent.
- Dates are `YYYY-MM-DD`, date and time are `YYYY-MM-DDTHH:mm`, durations are whole minutes.
- "Today" is `2026-11-07`. Weeks run Monday to Sunday. An activity counts on the day it starts.
- The examples below are real answers on a fresh seed (`npm run seed`).

## Errors shared by every endpoint

| Status | Body | When |
| --- | --- | --- |
| 401 | `{ "error": "Sign in required." }` | `X-User-Id` missing or unknown |
| 403 | `{ "error": "This account is suspended." }` | the user is suspended (`s5`) |
| 403 | `{ "error": "You are not allowed to do this." }` | wrong role for the route |
| 404 | `{ "error": "Not found." }` | the activity does not exist, or it belongs to another student |

The tables below list only the other errors of each endpoint.

---

## Activities (role: student)

A student sees and changes only his own activities. The owner is always the signed-in user and is never taken from the body.

### GET /api/activities

The student's activities, newest start first. `from` and `to` are optional and work on the day an activity starts.

Request: `GET /api/activities?from=2026-11-07&to=2026-11-07` with `X-User-Id: s1`

Success `200`:

    [
      { "id": "a2", "studentId": "s1", "categoryId": "cat-work", "start": "2026-11-07T11:00", "end": "2026-11-07T12:00", "notes": "Project task" },
      { "id": "a1", "studentId": "s1", "categoryId": "cat-study", "start": "2026-11-07T09:00", "end": "2026-11-07T10:30", "notes": "Lecture review" }
    ]

Without `from` and `to` the seed student `s1` gets all 47 activities.

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Enter valid start and end dates." }` (`from` or `to` is not a real `YYYY-MM-DD` date) |

### GET /api/activities/:id

One activity of the student.

Request: `GET /api/activities/a1` with `X-User-Id: s1`

Success `200`:

    { "id": "a1", "studentId": "s1", "categoryId": "cat-study", "start": "2026-11-07T09:00", "end": "2026-11-07T10:30", "notes": "Lecture review" }

Errors: only the shared ones (404 when the id is not his).

### POST /api/activities

Adds an activity.

Body: `{ "categoryId": "cat-study", "start": "2026-11-06T18:00", "end": "2026-11-06T19:00", "notes": "Practice" }`

`notes` is optional. Success `201`:

    { "id": "a-wminxd", "studentId": "s1", "categoryId": "cat-study", "start": "2026-11-06T18:00", "end": "2026-11-06T19:00", "notes": "Practice" }

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Category, start and end date and time are required." }` (a field is missing, a date and time is not a real `YYYY-MM-DDTHH:mm`, or the category does not exist) |
| 400 | `{ "error": "End must be later than start." }` |
| 400 | `{ "error": "This time overlaps an existing activity (Fri 6 Nov, 18:00–19:00)." }` (the text names the date and time of the other activity) |
| 400 | `{ "error": "Activities cannot be in the future." }` (the start day is after today) |

### PUT /api/activities/:id

Changes any of `categoryId`, `start`, `end`, `notes`. A field that is not sent keeps its old value. The checks are the same as for POST, and the activity does not overlap itself.

Body: `{ "notes": "changed" }`

Success `200`: the whole activity with the new values.

Errors: the same 400 errors as POST, and 404.

### DELETE /api/activities/:id

Deletes one activity of the student.

Success `204` (no body).

Errors: only the shared ones (404 when the id is not his).

---

## Dashboard (role: student)

### GET /api/dashboard

Totals for a day, a week or a month, compared with the period before.

Query: `period` is `day`, `week` (default) or `month`. `offset` is `0` (default, the current period) or a negative whole number (`-1` is the period before).

Request: `GET /api/dashboard?period=week&offset=0` with `X-User-Id: s1`

Success `200`:

    {
      "range": { "from": "2026-11-02", "to": "2026-11-08" },
      "totalMinutes": 2040,
      "previousTotal": 1840,
      "comparison": { "diffMinutes": 200, "percent": 11 },
      "byCategory": [
        { "categoryId": "cat-study", "minutes": 360, "percent": 18 },
        { "categoryId": "cat-work", "minutes": 510, "percent": 25 },
        { "categoryId": "cat-exercise", "minutes": 330, "percent": 16 },
        { "categoryId": "cat-sleep", "minutes": 180, "percent": 9 },
        { "categoryId": "cat-social", "minutes": 300, "percent": 15 },
        { "categoryId": "cat-gaming", "minutes": 360, "percent": 17 }
      ],
      "topCategoryId": "cat-work",
      "goalSummary": { "onTrack": 3, "total": 4 }
    }

- `byCategory` lists only the categories with more than 0 minutes, in category order. The percents are whole numbers that add up to 100.
- `comparison.diffMinutes` is this period minus the previous one; `percent` is 0 when the previous period has no time.
- `topCategoryId` is `null` when nothing is logged.
- `goalSummary` counts the goals of the week that contains `range.to`, using the time of that week.
- A month with offset 0 runs from the first day of the month to today.

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Choose a valid period." }` |
| 400 | `{ "error": "Offset must be 0 or a negative whole number." }` |

---

## Reports (role: student)

### GET /api/reports

Totals, shares and weekly goals for any date range.

Query: `from` and `to`, both required, `YYYY-MM-DD`, `from` not after `to`.

Request: `GET /api/reports?from=2026-11-02&to=2026-11-08` with `X-User-Id: s1`

Success `200` (only the first goal is shown here):

    {
      "range": { "from": "2026-11-02", "to": "2026-11-08" },
      "totalMinutes": 2040,
      "previousRange": { "from": "2026-10-26", "to": "2026-11-01" },
      "previousTotal": 1840,
      "comparison": { "diffMinutes": 200, "percent": 11 },
      "byCategory": [
        { "categoryId": "cat-study", "minutes": 360, "percent": 18 },
        ...
      ],
      "topCategoryId": "cat-work",
      "goals": [
        {
          "id": "g1", "studentId": "s1", "categoryId": "cat-study", "weekStart": "2026-11-02",
          "targetMinutes": 600, "direction": "atLeast",
          "progress": { "logged": 360, "target": 600, "percent": 60, "status": "inProgress", "diffMinutes": 240 }
        },
        ...
      ]
    }

- `previousRange` has the same number of days as the range and ends the day before `from`.
- `goals` are the student's goals whose week starts inside the range. `progress` counts the time of the goal's own week, not of the whole range.
- `progress.status` is `reached`, `inProgress` or `missed` for an "at least" goal, and `withinLimit` or `exceeded` for an "at most" goal.
- `byCategory`, `topCategoryId` and `comparison` work as in the dashboard.

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Enter both dates as YYYY-MM-DD." }` (a date is missing, or it is not a real date) |
| 400 | `{ "error": "End date must be on or after the start date." }` |

---

## Usage (role: administrator)

### GET /api/admin/usage

Platform totals for a date range. The stored numbers are for 7 days; they are scaled to the length of the range with `Math.round(count * days / 7)`. The answer has only totals, never private records.

Query: `from` and `to`, both required, `YYYY-MM-DD`, `from` not after `to`.

Request: `GET /api/admin/usage?from=2026-11-02&to=2026-11-08` with `X-User-Id: a1`

Success `200` (7 days):

    { "students": 14, "mentors": 3, "activities": 412, "requests": 27, "reports": 5 }

The same numbers for one day (`from=2026-11-07&to=2026-11-07`):

    { "students": 2, "mentors": 0, "activities": 59, "requests": 4, "reports": 1 }

| Status | Body |
| --- | --- |
| 400 | `{ "error": "Enter both dates as YYYY-MM-DD." }` (a date is missing, or it is not a real date) |
| 400 | `{ "error": "End date must be on or after the start date." }` |
| 403 | `{ "error": "You are not allowed to do this." }` (a student or a mentor calls it) |

---

## How the pages use it

| Page | Calls |
| --- | --- |
| Activities, Calendar | `GET /api/activities`, `DELETE /api/activities/:id` |
| Add and edit dialog | `POST /api/activities`, `PUT /api/activities/:id` |
| Dashboard | `GET /api/dashboard` |
| Reports | `GET /api/reports` |
| Administration dashboard | `GET /api/admin/usage` |

The pages also read `GET /api/lookups/categories` and `GET /api/lookups/users` (kit routes) for category names and the user's name.
