# Goals API

Base URL: http://localhost:8080/api

All documented endpoints require an active account. Student endpoints require the student role; mentor endpoints require the mentor role; admin endpoints require the admin role. Send the caller's ID in the `X-User-Id` header. Examples use `s1` for students, `m1` for mentors, and `a1` for administrators.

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


## GET /api/feedback

**Who can call:** Active students. Returns feedback only on goals owned by the caller.

**Body/query:** None required.

Removed feedback is hidden. Results are sorted by date, newest first. Each item contains the cleaned feedback record and its cleaned goal. There is no progress field on the nested goal.

**Example request:**

```http
GET http://localhost:8080/api/feedback
X-User-Id: s1
```

**Example success: 200 OK**

The example below shows one item from the response array. On a fresh seed, s1 receives f1, f2, f4, and f3 in that order. This is an illustrative excerpt, not the complete seeded response.

```json
[
  {
    "id": "f2",
    "goalId": "g1",
    "mentorId": "m1",
    "type": "suggestion",
    "text": "Consider an earlier study start.",
    "detail": "Consider moving some study hours earlier in the week to reduce late-day load.",
    "date": "2026-11-05",
    "reported": false,
    "removed": false,
    "goal": {
      "id": "g1",
      "studentId": "s1",
      "categoryId": "cat-study",
      "weekStart": "2026-11-02",
      "targetMinutes": 600,
      "direction": "atLeast"
    }
  }
]
```

If there is no matching feedback, the response is 200 with an empty array:

```json
[]
```

**Errors:**

| Status | When | Exact response body |
| --- | --- | --- |
| 401 | Missing or unknown X-User-Id | `{"error":"Sign in required."}` |
| 403 | Suspended account | `{"error":"This account is suspended."}` |
| 403 | Caller is not a student | `{"error":"You are not allowed to do this."}` |

## POST /api/feedback/:id/report

**Who can call:** Active students. The feedback must belong to one of the caller's goals.

**Path:** `id` is the application's feedback ID, such as `f2`, not a goal ID or MongoDB's `_id`.

**Body:**

| Field | Required | Rule |
| --- | --- | --- |
| reason | Yes | Must not be blank after trimming. Saved without leading or trailing whitespace. |
| details | No | Additional information. If omitted or null, saved as an empty string. |

The route checks that the feedback exists and is not removed, then checks goal ownership. It then validates the reason and rejects feedback whose `reported` field is already true.

The server generates the report ID and takes reporterId from the signed-in user. It creates a pending report dated TODAY, then sets the feedback's reported field to true. Reporting does not remove or hide the feedback.

**Example request:**

```http
POST http://localhost:8080/api/feedback/f2/report
X-User-Id: s1
Content-Type: application/json

{
  "reason": "  Spam  "
}
```

**Example success: 201 Created**

This example assumes f2 has not already been reported. `cr-example` is an illustrative generated ID. The empty decisionReason is the model's default.

```json
{
  "id": "cr-example",
  "feedbackId": "f2",
  "reporterId": "s1",
  "reason": "Spam",
  "details": "",
  "status": "pending",
  "decisionReason": "",
  "date": "2026-11-07"
}
```

**Errors:**

| Status | When | Exact response body |
| --- | --- | --- |
| 400 | Reason is missing or blank after trimming | `{"error":"A reason is required before submitting."}` |
| 400 | Feedback already has reported set to true | `{"error":"You already have an unresolved report for this content."}` |
| 401 | Missing or unknown X-User-Id | `{"error":"Sign in required."}` |
| 403 | Suspended account | `{"error":"This account is suspended."}` |
| 403 | Caller is not a student | `{"error":"You are not allowed to do this."}` |
| 404 | Feedback does not exist, is removed, its goal is missing, or its goal belongs to another student | `{"error":"Not found."}` |

Sending the same valid report request twice returns 201 the first time and 400 with the already-reported message the second time.

The current check uses `feedback.reported`; it does not search for a pending report. Dismissing a report does not reset that flag, so the same feedback remains blocked from being reported again. The error wording is preserved exactly from Phase 4.


## GET /api/mentor/shared/:requestId

**Who can call:** Active mentors. The request must belong to the caller and have status accepted.

**Path:** `requestId` is the sharing request ID, such as `r1`.

**Query:**

| Name | Required | Rule |
| --- | --- | --- |
| from | No | A real date in YYYY-MM-DD format. Defaults to the request's approved from date. |
| to | No | A real date in YYYY-MM-DD format. Defaults to the request's approved to date. |

There is no request body. The selected range must be inside the approved range, and from cannot be after to. An explicitly empty query value is invalid.

The response includes the cleaned request, the student's id and mentorName, shared activities, and shared goals with progress. Activities are newest first, restricted to the approved and selected dates using their starting day. Private activity notes are omitted. Goals must belong to the student and appear in request.goalIds.

Goal progress uses the returned activities within each goal's week. Narrowing from/to can therefore change the displayed goal progress. The request object retains the original approved dates.

**Example request:**

```http
GET http://localhost:8080/api/mentor/shared/r1?from=2026-11-07&to=2026-11-07
X-User-Id: m1
```

**Example success: 200 OK**

This illustrative response uses r1 and the seeded activities on November 7.

```json
{
  "request": {
    "id": "r1",
    "studentId": "s1",
    "mentorId": "m1",
    "from": "2026-11-02",
    "to": "2026-11-08",
    "scope": [
      "summary",
      "reports"
    ],
    "goalIds": [
      "g1"
    ],
    "status": "accepted",
    "decidedOn": ""
  },
  "student": {
    "id": "s1",
    "mentorName": "Student A"
  },
  "activities": [
    {
      "id": "a2",
      "studentId": "s1",
      "categoryId": "cat-work",
      "start": "2026-11-07T11:00",
      "end": "2026-11-07T12:00"
    },
    {
      "id": "a1",
      "studentId": "s1",
      "categoryId": "cat-study",
      "start": "2026-11-07T09:00",
      "end": "2026-11-07T10:30"
    }
  ],
  "goals": [
    {
      "id": "g1",
      "studentId": "s1",
      "categoryId": "cat-study",
      "weekStart": "2026-11-02",
      "targetMinutes": 600,
      "direction": "atLeast",
      "progress": {
        "logged": 90,
        "target": 600,
        "percent": 15,
        "status": "inProgress",
        "diffMinutes": 510
      }
    }
  ]
}
```

An accepted request with no shared goal IDs returns an empty goals array. A range with no activity returns an empty activities array.

**Errors:**

| Status | When | Exact response body |
| --- | --- | --- |
| 400 | Invalid dates, reversed range, or dates outside the approved range | `{"error":"Selected dates must be within the approved range, and View from cannot be after View to."}` |
| 401 | Missing or unknown X-User-Id | `{"error":"Sign in required."}` |
| 403 | Suspended account | `{"error":"This account is suspended."}` |
| 403 | Caller is not a mentor | `{"error":"You are not allowed to do this."}` |
| 403 | Request is not accepted or belongs to another mentor | `{"error":"Access unavailable: sharing was ended or revoked by the student."}` |
| 404 | Sharing request or student does not exist | `{"error":"Not found."}` |

The server first checks whether the request exists. An existing request that is not accepted or is not the caller's returns 403.

## GET /api/mentor/goals/:goalId

**Who can call:** Active mentors with an accepted sharing request that includes this goal.

**Path:** `goalId` is the goal's application ID, such as `g1`.

**Body/query:** None required.

The server checks that the goal exists, finds an accepted request for the caller containing the goal ID, and checks that the goal belongs to the request's student.

The response includes the cleaned goal and request, progress, the student's mentorName only, and cleaned feedback. Progress uses the student's activities within both the approved sharing dates and the goal's week.

Removed feedback is hidden. Feedback is sorted newest first. The current route returns visible feedback on the goal from all mentors, rather than filtering it by the caller's mentor ID.

**Example request:**

```http
GET http://localhost:8080/api/mentor/goals/g1
X-User-Id: m1
```

**Example success: 200 OK**

This illustrative excerpt shows only the first feedback item to keep the example short. On a fresh seed, the feedback array contains f1, f2, f4, and f3, in that order.

```json
{
  "goal": {
    "id": "g1",
    "studentId": "s1",
    "categoryId": "cat-study",
    "weekStart": "2026-11-02",
    "targetMinutes": 600,
    "direction": "atLeast"
  },
  "progress": {
    "logged": 360,
    "target": 600,
    "percent": 60,
    "status": "inProgress",
    "diffMinutes": 240
  },
  "student": {
    "mentorName": "Student A"
  },
  "request": {
    "id": "r1",
    "studentId": "s1",
    "mentorId": "m1",
    "from": "2026-11-02",
    "to": "2026-11-08",
    "scope": [
      "summary",
      "reports"
    ],
    "goalIds": [
      "g1"
    ],
    "status": "accepted",
    "decidedOn": ""
  },
  "feedback": [
    {
      "id": "f1",
      "goalId": "g1",
      "mentorId": "m1",
      "type": "comment",
      "text": "Steady progress this week.",
      "detail": "",
      "date": "2026-11-06",
      "reported": true,
      "removed": false
    }
  ]
}
```

If there is no visible feedback on an accessible goal, feedback is an empty array.

**Errors:**

| Status | When | Exact response body |
| --- | --- | --- |
| 401 | Missing or unknown X-User-Id | `{"error":"Sign in required."}` |
| 403 | Suspended account | `{"error":"This account is suspended."}` |
| 403 | Caller is not a mentor | `{"error":"You are not allowed to do this."}` |
| 403 | No accepted request shares this goal with the caller, or the request's student does not own the goal | `{"error":"Permission withdrawn: you no longer have access to this goal."}` |
| 404 | Goal or student does not exist | `{"error":"Not found."}` |

Revoked, ended, pending, or declined requests do not grant access.

## POST /api/mentor/goals/:goalId/feedback

**Who can call:** Active mentors with an accepted sharing request that includes this goal.

**Path:** `goalId` is the goal's application ID.

**Body:**

| Field | Required | Rule |
| --- | --- | --- |
| type | Yes | comment, suggestion, or flag. |
| text | Yes | Must not be blank after trimming. Saved without leading or trailing whitespace. |

After authentication and role checks, the server validates the body before looking up the goal and checking access.

The server generates the feedback ID, takes mentorId from the signed-in user, and uses TODAY for the date. New feedback has reported false and removed false. Creating feedback does not change the student's goal or activities.

**Example request:**

```http
POST http://localhost:8080/api/mentor/goals/g1/feedback
X-User-Id: m1
Content-Type: application/json

{"type":"comment","text":"  Keep up the steady progress.  "}
```

**Example success: 201 Created**

`f-example` is an illustrative generated ID. The empty detail field is the model's default.

```json
{
  "id": "f-example",
  "goalId": "g1",
  "mentorId": "m1",
  "type": "comment",
  "text": "Keep up the steady progress.",
  "detail": "",
  "date": "2026-11-07",
  "reported": false,
  "removed": false
}
```

**Errors:**

| Status | When | Exact response body |
| --- | --- | --- |
| 400 | Missing or invalid feedback type | `{"error":"Feedback type must be comment, suggestion or flag."}` |
| 400 | Blank or missing text for a comment | `{"error":"Comment cannot be empty."}` |
| 400 | Blank or missing text for a suggestion | `{"error":"Message is required."}` |
| 400 | Blank or missing text for a flag | `{"error":"Explanation is required."}` |
| 401 | Missing or unknown X-User-Id | `{"error":"Sign in required."}` |
| 403 | Suspended account | `{"error":"This account is suspended."}` |
| 403 | Caller is not a mentor | `{"error":"You are not allowed to do this."}` |
| 403 | No accepted request shares this goal with the caller, or the request's student does not own the goal | `{"error":"Permission withdrawn: you no longer have access to this goal."}` |
| 404 | Goal does not exist | `{"error":"Not found."}` |


## GET /api/admin/reports

**Who can call:** Active administrators. The examples use `X-User-Id: a1`.

**Query:**

| Name | Required | Meaning |
| --- | --- | --- |
| status | No | pending returns pending reports. closed returns reports whose status is dismissed or removed. |

There is no request body. If status is omitted or has any other value, the current route applies no status filter. It does not return a validation error for other values. The route does not explicitly sort the results.

Each result contains the cleaned report, its cleaned feedback, and the reporter's id, name, and mentorName. Passwords and email addresses are not included in the reporter object. Removed feedback is included for administrator review. Missing related feedback or users appear as null.

**Example request:**

```http
GET http://localhost:8080/api/admin/reports?status=pending
X-User-Id: a1
```

To list all reports, omit the query. To list closed reports, use `?status=closed`.

**Example success: 200 OK**

This illustrative excerpt shows one report. A fresh seed contains three pending reports: c1, c2, and c3.

```json
[
  {
    "id": "c1",
    "feedbackId": "f1",
    "reporterId": "s1",
    "reason": "Inappropriate language",
    "details": "Added by the reporter",
    "status": "pending",
    "decisionReason": "",
    "date": "2026-11-06",
    "feedback": {
      "id": "f1",
      "goalId": "g1",
      "mentorId": "m1",
      "type": "comment",
      "text": "Steady progress this week.",
      "detail": "",
      "date": "2026-11-06",
      "reported": true,
      "removed": false
    },
    "reporter": {
      "id": "s1",
      "name": "Hammad Albalawi",
      "mentorName": "Student A"
    }
  }
]
```

If no reports match, the response is 200 with an empty array:

```json
[]
```

**Errors:**

| Status | When | Exact response body |
| --- | --- | --- |
| 401 | Missing or unknown X-User-Id | `{"error":"Sign in required."}` |
| 403 | Suspended account | `{"error":"This account is suspended."}` |
| 403 | Caller is not an administrator | `{"error":"You are not allowed to do this."}` |

## PUT /api/admin/reports/:id

**Who can call:** Active administrators.

**Path:** `id` is the application's content report ID, such as `c1`, not a feedback ID or MongoDB's `_id`.

**Body:**

| Field | Required | Rule |
| --- | --- | --- |
| decision | Yes | dismissed or removed. |
| reason | Yes | Must not be blank after trimming. Saved without leading or trailing whitespace as decisionReason. |

The server first loads the report and its feedback. Missing records return 404.

Validation then runs in this order:

1. The decision must be dismissed or removed.
2. The decision reason must not be blank.
3. The report must still have status pending.
4. For a removed decision, the feedback must not already have removed set to true.

The server updates this report's status and decisionReason first. For a removed decision, it then marks the feedback as removed and closes all other pending reports for that feedback with the same status and reason. Each write is awaited before the next write begins.

A dismissed decision closes only the selected report and leaves the feedback visible. Neither decision resets feedback.reported. The report's date remains its original submission date.

**Example request:**

```http
PUT http://localhost:8080/api/admin/reports/c1
X-User-Id: a1
Content-Type: application/json

{"decision":"dismissed","reason":"  No violation found.  "}
```

**Example success: 200 OK**

```json
{
  "id": "c1",
  "feedbackId": "f1",
  "reporterId": "s1",
  "reason": "Inappropriate language",
  "details": "Added by the reporter",
  "status": "dismissed",
  "decisionReason": "No violation found.",
  "date": "2026-11-06"
}
```

The response is the cleaned, updated report. It does not include the joined feedback or reporter objects returned by GET.

**Removal example request:**

```http
PUT http://localhost:8080/api/admin/reports/c2
X-User-Id: a1
Content-Type: application/json

{"decision":"removed","reason":"Content violates the rules."}
```

**Removal example success: 200 OK**

```json
{
  "id": "c2",
  "feedbackId": "f5",
  "reporterId": "s2",
  "reason": "Harassment",
  "details": "",
  "status": "removed",
  "decisionReason": "Content violates the rules.",
  "date": "2026-11-06"
}
```

Feedback f5 becomes removed. Any other pending reports for f5 become removed with the same decisionReason. Reports that were already closed are unchanged.

**Errors:**

| Status | When | Exact response body |
| --- | --- | --- |
| 400 | Missing or invalid decision | `{"error":"Invalid report decision."}` |
| 400 | Missing or blank decision reason | `{"error":"A decision reason is required."}` |
| 400 | Report is no longer pending | `{"error":"Already handled: another administrator closed this report."}` |
| 400 | Decision is removed and the feedback was already removed | `{"error":"Content unavailable: it was already removed."}` |
| 401 | Missing or unknown X-User-Id | `{"error":"Sign in required."}` |
| 403 | Suspended account | `{"error":"This account is suspended."}` |
| 403 | Caller is not an administrator | `{"error":"You are not allowed to do this."}` |
| 404 | Report or its feedback does not exist; also returned if the report disappears before the final read | `{"error":"Not found."}` |

The already-handled check runs before the already-removed check. Repeating a successful removal normally returns the already-handled error because the report is now closed. The already-removed error requires a report that is still pending while its feedback is already removed.

The writes are sequential, not an atomic transaction. If a later write fails, an earlier write may already have succeeded. Caught exceptions use the common error handling below.

## Error handling

The tables show the fixed error messages. For caught database or code exceptions, the kit's failFromException helper returns status 400 with an error property containing the actual exception message. That text depends on the failure and has no single fixed value.

Authentication and role checks run before the route handler. For PUT and DELETE, a missing goal and another student's goal both return the same 404 response.

