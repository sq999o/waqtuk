# Goals API

Base URL: http://localhost:8080/api

All four endpoints require an active student account. Send the student's ID in the `X-User-Id` header. The examples use `s1`.

For POST and PUT, send JSON with `Content-Type: application/json`. Successful JSON responses omit MongoDB's `_id` and `__v`.

These examples are illustrative, based on the seed data and route logic. They are not captured live test results. Read each example against a freshly seeded database. New goal IDs vary.

The kit uses a fixed `TODAY` of `2026-11-07`. The corresponding week starts on `2026-11-02`.

## GET /api/goals

**Who can call:** Active students. Returns only the caller's goals.

**Query:**

| Name | Required | Meaning |
| --- | --- | --- |
| weekStart | No | A real date in YYYY-MM-DD format. If omitted, defaults to startOfWeek(TODAY), currently 2026-11-02. |

There is no request body. A supplied date is used as given; this route does not move it to Monday.

**Example request:**

```http
GET http://localhost:8080/api/goals?weekStart=2026-11-02
X-User-Id: s1
```

**Example success: 200 OK**

The array order is not explicitly sorted by the route. This example shows the seeded goals in seed order.

```json
{
  "goals": [
    {
      "id": "g1",
      "studentId": "s1",
      "categoryId": "cat-study",
      "weekStart": "2026-11-02",
      "targetMinutes": 600,
      "direction": "atLeast",
      "progress": {
        "logged": 360,
        "target": 600,
        "percent": 60,
        "status": "inProgress",
        "diffMinutes": 240
      }
    },
    {
      "id": "g2",
      "studentId": "s1",
      "categoryId": "cat-exercise",
      "weekStart": "2026-11-02",
      "targetMinutes": 300,
      "direction": "atLeast",
      "progress": {
        "logged": 330,
        "target": 300,
        "percent": 110,
        "status": "reached",
        "diffMinutes": 30
      }
    },
    {
      "id": "g3",
      "studentId": "s1",
      "categoryId": "cat-social",
      "weekStart": "2026-11-02",
      "targetMinutes": 480,
      "direction": "atMost",
      "progress": {
        "logged": 300,
        "target": 480,
        "percent": 63,
        "status": "withinLimit",
        "diffMinutes": 180
      }
    },
    {
      "id": "g4",
      "studentId": "s1",
      "categoryId": "cat-gaming",
      "weekStart": "2026-11-02",
      "targetMinutes": 240,
      "direction": "atMost",
      "progress": {
        "logged": 360,
        "target": 240,
        "percent": 150,
        "status": "exceeded",
        "diffMinutes": 120
      }
    }
  ],
  "summary": {
    "onTrack": 3,
    "total": 4
  }
}
```

Each goal includes progress calculated from the student's activities in that category, from weekStart through weekStart + 6 days, inclusive. An activity counts fully on its starting day.

- `logged`: logged minutes.
- `target`: target minutes.
- `percent`: rounded logged/target percentage. It can exceed 100.
- `status`: reached, inProgress, missed, withinLimit, or exceeded.
- `diffMinutes`: absolute difference between target and logged minutes.

`summary.onTrack` counts reached, inProgress, and withinLimit goals. `summary.total` is the number of returned goals.

If the student has no goals for the selected week, the response is still 200:

```json
{"goals":[],"summary":{"onTrack":0,"total":0}}
```

**Errors:**

| Status | When | Exact response body |
| --- | --- | --- |
| 400 | Invalid weekStart format or impossible date | `{"error":"Week start must be a valid date in YYYY-MM-DD format."}` |
| 401 | Missing or unknown X-User-Id | `{"error":"Sign in required."}` |
| 403 | Suspended account | `{"error":"This account is suspended."}` |
| 403 | Caller is not a student | `{"error":"You are not allowed to do this."}` |

## POST /api/goals

**Who can call:** Active students.

**Body:**

| Field | Required | Rule |
| --- | --- | --- |
| categoryId | Yes | ID of a default category or a category owned by the student. |
| weekStart | Yes | A real date in YYYY-MM-DD format. |
| targetMinutes | Yes | JSON number; whole minutes from 60 to 10080 inclusive. Numeric strings are rejected. |
| direction | Yes | atLeast or atMost. |

The same student cannot have two goals with the same category and weekStart. The server generates the ID and takes studentId from the signed-in user. Body values cannot override these fields.

The current category query includes default categories and the student's own categories without filtering by active status.

**Example request:**

```http
POST http://localhost:8080/api/goals
X-User-Id: s1
Content-Type: application/json

{
  "categoryId": "cat-work",
  "weekStart": "2026-11-02",
  "targetMinutes": 600,
  "direction": "atLeast"
}
```

**Example success: 201 Created**

`g-example` below is an illustrative generated ID.

```json
{
  "id": "g-example",
  "studentId": "s1",
  "categoryId": "cat-work",
  "weekStart": "2026-11-02",
  "targetMinutes": 600,
  "direction": "atLeast"
}
```

POST returns the saved goal without a progress field.

**Errors:**

| Status | When | Exact response body |
| --- | --- | --- |
| 400 | A required field is missing or blank | `{"error":"Category, week start and target are required."}` |
| 400 | Invalid weekStart format or impossible date | `{"error":"Week start must be a valid date in YYYY-MM-DD format."}` |
| 400 | Invalid direction | `{"error":"Goal direction must be atLeast or atMost."}` |
| 400 | Target is not a whole number from 60 to 10080 | `{"error":"Target must be greater than 0 and no more than 168 hours."}` |
| 400 | Category is not in the student's usable categories | `{"error":"Please choose a valid category."}` |
| 400 | Another goal has the same category and week for this student | `{"error":"A goal for this category and week already exists."}` |
| 401 | Missing or unknown X-User-Id | `{"error":"Sign in required."}` |
| 403 | Suspended account | `{"error":"This account is suspended."}` |
| 403 | Caller is not a student | `{"error":"You are not allowed to do this."}` |

The target error keeps the exact Phase 4 wording. The enforced minimum is 60 minutes, even though the message says greater than 0. Both 0 minutes and 10140 minutes (169 hours) fail.

## PUT /api/goals/:id

**Who can call:** Active students, for their own goals only.

**Path:** `id` is the application's goal ID, such as `g1`, not MongoDB's `_id`.

**Body:** Any of categoryId, weekStart, targetMinutes, and direction. The rules are the same as POST.

Omitted fields keep their old values. An empty JSON object leaves the goal unchanged if its existing values are valid. Explicit blank or null values are validated; they do not mean “keep the old value.” The goal's ID and studentId cannot be changed.

The server validates the merged values and excludes this goal from the duplicate check.

**Example request:**

```http
PUT http://localhost:8080/api/goals/g1
X-User-Id: s1
Content-Type: application/json

{"targetMinutes":660}
```

**Example success: 200 OK**

```json
{
  "id": "g1",
  "studentId": "s1",
  "categoryId": "cat-study",
  "weekStart": "2026-11-02",
  "targetMinutes": 660,
  "direction": "atLeast"
}
```

Only targetMinutes changed. PUT returns the saved goal without a progress field.

**Errors:**

| Status | When | Exact response body |
| --- | --- | --- |
| 400 | A required field is missing or blank | `{"error":"Category, week start and target are required."}` |
| 400 | Invalid weekStart format or impossible date | `{"error":"Week start must be a valid date in YYYY-MM-DD format."}` |
| 400 | Invalid direction | `{"error":"Goal direction must be atLeast or atMost."}` |
| 400 | Target is not a whole number from 60 to 10080 | `{"error":"Target must be greater than 0 and no more than 168 hours."}` |
| 400 | Category is not in the student's usable categories | `{"error":"Please choose a valid category."}` |
| 400 | Another goal has the same category and week for this student | `{"error":"A goal for this category and week already exists."}` |
| 401 | Missing or unknown X-User-Id | `{"error":"Sign in required."}` |
| 403 | Suspended account | `{"error":"This account is suspended."}` |
| 403 | Caller is not a student | `{"error":"You are not allowed to do this."}` |
| 404 | Goal does not exist or belongs to another student | `{"error":"Not found."}` |

For PUT, the required-field error means the merged goal has a missing or blank required value. Merely omitting an editable field does not cause that error.

## DELETE /api/goals/:id

**Who can call:** Active students, for their own goals only.

**Path:** `id` is the application's goal ID.

**Body/query:** None required.

**Example request:**

```http
DELETE http://localhost:8080/api/goals/g5
X-User-Id: s1
```

**Example success: 204 No Content**

There is no response body. The goal is deleted. This endpoint does not delete activities or related records.

Repeating the request after successful deletion returns 404.

**Errors:**

| Status | When | Exact response body |
| --- | --- | --- |
| 401 | Missing or unknown X-User-Id | `{"error":"Sign in required."}` |
| 403 | Suspended account | `{"error":"This account is suspended."}` |
| 403 | Caller is not a student | `{"error":"You are not allowed to do this."}` |
| 404 | Goal does not exist or belongs to another student | `{"error":"Not found."}` |

## Error handling

The tables show the fixed error messages. For caught database or code exceptions, the kit's failFromException helper returns status 400 with an error property containing the actual exception message. That text depends on the failure and has no single fixed value.

Authentication and role checks run before the route handler. For PUT and DELETE, a missing goal and another student's goal both return the same 404 response.

