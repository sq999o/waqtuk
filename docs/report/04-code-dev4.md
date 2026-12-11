# d. Source Code Highlights — Dev 4

Saeed Ibrahim Alorayj — 202338250

## 1. The life of a sharing request

I chose this snippet because sharing is the core of my slice: a student's data reaches a mentor only through a request that moves between six statuses. Every button on the Sharing, Mentor Requests and Shared Students pages calls one of these routes, and all of them go through the same function.

**Source file:** `server/routes/accounts.js`

**Inside** `async function changeStatus(req, res, ownerField, check, nextStatus)` (lines 147 to 165; the `try`/`catch` around them is left out):

```javascript
    const filter = { id: req.params.id };

    filter[ownerField] = req.user.id;

    const request = await SharingRequest.findOne(filter);

    if (request === null) return fail(res, 404, "Not found.");

    const result = await check(request);

    if (!result.ok) return fail(res, 400, result.error);

    await SharingRequest.updateOne({ id: request.id }, {
      $set: { status: nextStatus, decidedOn: TODAY }
    });

    const saved = await SharingRequest.findOne({ id: request.id });

    res.json(clean(saved));
```

**Source file:** `server/routes/accounts.js` (two of the five routes that use it)

```javascript
// A pending request is cancelled; an accepted one is revoked.
router.put("/sharing/:id/cancel", function (req, res) {
  return changeStatus(req, res, "studentId", r => validateTransition(r, "pending"), "cancelled");
});

router.put("/sharing/:id/revoke", function (req, res) {
  return changeStatus(req, res, "studentId", r => validateTransition(r, "accepted"), "revoked");
});
```

**Source file:** `server/validators/account.js`

```javascript
function validateTransition(request, expectedStatus) {
  if (request.status !== expectedStatus) {
    return fail(messages.unavailable);
  }

  return { ok: true };
}
```

`changeStatus` looks the request up by its id **and** by the signed-in user (`studentId` for the student's buttons, `mentorId` for the mentor's), so nobody can change a request that is not theirs: they get 404 as if it did not exist.
Each route passes the status it expects: a student cancels only a `pending` request and revokes only an `accepted` one; a mentor declines only a `pending` request and ends only an `accepted` one.
If the request changed in the meantime (for example the student cancelled it while the mentor's page was open), `validateTransition` returns the message "This request is no longer available. It was cancelled or replaced by the student." with status 400, and the page shows it unchanged.
Accepting uses the same function with a longer check: the student must still be active, the shared goals must still exist and no other open request may exist.

## 2. Suspending a user ends their sharing

I chose this snippet because it connects two parts of my slice: the administrator's user management and the sharing requests. Suspending an account must also take away every access that the account gave or received.

**Source file:** `server/routes/accounts.js`, endpoint `PUT /api/admin/users/:id/status`

```javascript
// Suspending also ends the user's sharing: pending requests become cancelled and accepted ones
// revoked, whether the user is the student or the mentor of the request. Reactivating does not
// bring them back: sharing needs a new request and a new acceptance.

    await User.updateOne({ id: user.id }, { $set: { status: status } });

    if (status === "suspended") {
      const ofUser = [{ studentId: user.id }, { mentorId: user.id }];

      await SharingRequest.updateMany(
        { $or: ofUser, status: "pending" },
        { $set: { status: "cancelled", decidedOn: TODAY } }
      );
      await SharingRequest.updateMany(
        { $or: ofUser, status: "accepted" },
        { $set: { status: "revoked", decidedOn: TODAY } }
      );
    }
```

The administrator can suspend only students and mentors, and must give a reason.
After the account is suspended, two `updateMany` queries change every request where the user is the student **or** the mentor (`$or`): pending requests become `cancelled` and accepted ones `revoked`, with today's date in `decidedOn`.
A suspended mentor therefore loses access to every shared student at once, and a suspended student's data is no longer shared.
Reactivating the account does not bring the sharing back: the student must send a new request and the mentor must accept it again. The REST Client file `server/http/accounts.http` checks this: request r3 is revoked after Mentor A is suspended.
