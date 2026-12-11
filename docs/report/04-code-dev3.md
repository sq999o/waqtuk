# d. Source Code Highlights — Dev 3

Abdallah Al-Mogbel — 202340310

## Mentor feedback access check

I chose this snippet from my goals and feedback routes because it shows how I check a mentor's permission before saving feedback.

**Source file:** `server/routes/goals.js`  
**Endpoint:** `POST /api/mentor/goals/:goalId/feedback`

```javascript
    const request = await findRequestForGoal(
      req.user.id,
      goal.id
    );

    if (request === null || request.studentId !== goal.studentId) {
      return fail(
        res,
        403,
        "Permission withdrawn: you no longer have access to this goal."
      );
    }
```

I call `findRequestForGoal` with the signed-in mentor's ID and the goal's ID to find an accepted sharing request for that goal.  
I reject the request if no matching sharing request exists or if its student does not own the goal.  
I return HTTP 403 with a clear message when the permission check fails.  
I place this check before creating the feedback, so a mentor without permission cannot save feedback through this route.
