# f. Learnings and Reflections — Dev 3

Abdallah Al-Mogbel — 202340310

## Three things I learned

1. I learned how to handle a request through a route, validate the input, work with MongoDB and return a response. I used this in the backend for goals, feedback and mentor views.
2. I learned how to test endpoints with a `.http` file and check that each response has the expected status code and error message.
3. I learned that a website can behave differently across browsers and phones. I tested on Chrome, Edge, Firefox, iPhone Safari and Xiaomi Chrome.

## What was hard

I found it difficult to fix the Git error involving `package-lock.json` when I pulled changes.

## Two limits I noticed

1. I noticed that the free backend sleeps when it is not being used, so the first request can take about 30 seconds.
2. I noticed that sign-in relies on a user ID sent by the browser, and the demo passwords are public. I would not treat this as production security because someone who knows a user ID can pretend to be that user.

## Two improvements I identified during the project

1. I identified password hashing and signed tokens as improvements to sign-in security. I would use signed tokens so that knowing a user ID alone is not enough to act as that user.
2. I identified the Calendar page's nested controls as something to fix. Buttons inside an element with `role="button"` can cause problems for keyboard and screen reader users.

## h. My AI usage reflection

**What worked:** When I gave AI detailed prompts, its output usually needed little or no editing.  
**Where it made an error:** Along with documentation errors, I found false warnings during code reviews. For example, AI tested the report validator directly and incorrectly said that an empty report request would expose a JavaScript error; my local cURL test through Express returned the correct HTTP 400 response: `A reason is required before submitting.`  
**How I checked it:** I ran `npm run seed` and `npm start`, checked `/api/health`, sent the requests in `goals.http` and compared their statuses and messages, tested my pages in the browser, and tested the live site on desktop and two phones.
