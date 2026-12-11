# f. Learnings and Reflections — Dev 4

Saeed Ibrahim Alorayj — 202338250 (accounts and sharing)

## Key learnings

1. **A REST API is only safe if every query is limited to the signed-in user.** In my sharing routes the request is looked up by its id *and* by the student or mentor who owns it, so another user gets 404. Checking the role alone would not have been enough.
2. **Status changes need a rule for every case, not only the happy path.** A sharing request has six statuses, and two people can act on it at the same time. Writing the expected status into each route, and testing every error with the 64 requests of `server/http/accounts.http`, showed me how many cases a simple "Accept" button hides.
3. **Working in a team needs clear ownership.** One owner per file, small pull requests and stacked branches let four people build one application without conflicts. When the leader and I both fixed the plain-text passwords in Phase 6, I learned to announce a task before starting it.

## Limitations I saw

1. **Sign-in is not production security.** After login the API trusts the user id that the browser sends in `X-User-Id`, as the course taught; anyone who changes that header can act as another user.
2. **The reason for a suspension is not stored.** The administrator must type it, but the kit's `User` model has no field for it, so it is checked and then lost.

## What I would improve

1. Replace `X-User-Id` with signed tokens (for example JWT) and an expiry time, so the server knows who is signed in without trusting the browser.
2. Store the suspension reason and history, and notify the student or mentor when a sharing request is accepted, declined, revoked or ended.

## AI notes for section h

- **What worked:** Claude Code turned my Phase 4 rules and exact error messages into the validator, the routes and the REST Client requests, and explained each part before I committed it.
- **Where it made an error:** it could not run MongoDB, so its tests used an in-memory stand-in, and one of its own checks still expected a plain-text password after the hashing change; it also opened one pull request (#66) on the wrong base branch.
- **How I checked it:** I ran MongoDB and the server on my Windows computer and sent all 64 requests myself, tested the six pages in the browser, and noticed the wrong base of #66, which #67 fixed.
