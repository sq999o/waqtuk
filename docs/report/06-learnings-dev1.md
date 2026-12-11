# f. Learnings and Reflections — Dev 1

Hammad Albalawi — 202340110 (activities, dashboard, calendar, reports; team leader)

## Key learnings

1. **Deployment is mostly configuration.** The same code ran locally and live once the three settings were right: `MONGODB_URI` (kept only in Render), `VITE_API_URL` (read when the front-end is built) and `CLIENT_ORIGIN` (the only site allowed to call the API). A change of one of them needs a new deploy, and a secret must never be written in a file, a chat or a screenshot.
2. **A single-page app needs the host's help.** A refreshed page such as `/reports` answered "Not Found" until I added a rewrite rule (`/*` to `/index.html`) in the Render dashboard. The `_redirects` file I had added first is a Netlify feature and did nothing on Render; I learned to test on the real host instead of trusting a guess.
3. **Rules belong on the server, and shared data needs care.** The overlap check, the date checks and the percentages live in the back-end, so every page gets the same answer. Because the live database is shared, I had to reset it with the seed script before a demo, and a change in how passwords are stored needed a new seed straight after the deploy.
4. **A frozen starter kit let four people work in parallel.** One owner per file, a stack of small pull requests and a few agreed kit files meant that there were almost no merge conflicts. The cost was that every change to a kit file (`server/server.js`, `src/api/http.js`) had to go through me, in a separate commit.

## Limitations I saw

1. **Sign-in is not production security.** After login the API trusts the id in `X-User-Id`; anyone who changes that header can act as another user. Passwords are hashed (scrypt), but there are no signed tokens or sessions.
2. **The free hosting sleeps.** The first request after a pause takes 30 to 50 seconds. The database also accepts connections from every address (`0.0.0.0/0`), because the free Render plan has no fixed address.
3. **Simplifications for the course.** The application "today" is fixed at 7 November 2026, dates are stored as text, and the administrator usage numbers are one stored weekly figure scaled by the number of days.

## What I would improve

1. Replace `X-User-Id` with signed tokens and an expiry time, and limit the database to a fixed address or a private network.
2. Use hosting that stays awake, and set up automatic deployment after each merge (the automatic deploy did not start for us, so we pressed Manual Deploy every time).
3. Test the back-end automatically against a real test database in every pull request, and calculate the administrator usage numbers from the real records.

## AI notes for section h

- **What worked:** Claude Code coached me one task at a time, reviewed my code, wrote the API document and the page wiring, explained each step of the Atlas and Render set-up, and found why the refreshed page and the merged change did not show on the site.
- **Where it made an error:** it suggested `public/_redirects` for page refresh, which does not work on Render; its first version of my validator accepted dates that do not exist (the checks for real dates were added after review); and it could not run MongoDB or open the live site, so its own tests used an in-memory stand-in.
- **How I checked it:** I ran MongoDB and sent every request of my REST Client file myself, tested my pages in the browser, created the cloud services myself without showing any secret to the assistant, and checked the live site (student, mentor and administrator) from my own browser after every deploy.
