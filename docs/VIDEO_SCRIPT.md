# Video script: how to use Waqtuk

Owner: Dev 4 (Saeed Ibrahim Alorayj). The script of the short Milestone 6 video, recorded on the live site https://waqtuk-app.onrender.com. Target length: about 5 minutes. Accounts and password: `docs/DEMO_ACCOUNTS.md`.

## Before recording

1. Open the live site one minute before and sign in once: the free back-end sleeps when idle and the first request can take about half a minute (KI-01).
2. Ask the leader whether the data should be reset first (`npm run seed`), so the numbers below match.
3. Record the browser window only (1280 × 720 or larger), close other tabs and notifications. Never show a dashboard of Render or Atlas, a terminal or any setting.
4. Optional: at the end, switch the browser to a phone-size view (DevTools device toolbar) for 10 seconds to show the responsive layout.

The app's "today" is 7 November 2026 (mock data), so the pages show the week of 2 to 8 November.

## Scenes

| # | Time | On screen | What to say |
| --- | --- | --- | --- |
| 1 | 0:00 | The login page | "This is Waqtuk, a time-tracking web app for students, their mentors and administrators. It is live on Render: the front-end and the Express API run over HTTPS and the data is in MongoDB Atlas." |
| 2 | 0:15 | Type a wrong password, then sign in as `student@example.com` / `Password1` | "A wrong password gives one general error. With the right one, the student lands on the dashboard." |
| 3 | 0:35 | Dashboard | "The dashboard shows this week's total, 34 hours, the time per category and how many goals are on track: 3 of 4." |
| 4 | 0:55 | Activities: add an activity (category, start, end, note), then edit or delete it | "Activities are what the student logs. Each one has a category, a start and an end. The form checks the times and the totals update straight away." |
| 5 | 1:30 | Calendar: open a day, show its activities | "The calendar shows which days have activities; opening a day lists them." |
| 6 | 1:50 | Reports: switch day, week and month | "Reports compare the time per category with the previous period." |
| 7 | 2:10 | Goals: show a goal and its progress | "Goals set a weekly target, at least or at most a number of hours per category, and show the progress." |
| 8 | 2:30 | Sharing: send a request to Mentor C with a period, scope and goals; show the list (pending, accepted) | "The student decides what a mentor may see: a period, the summary or the reports, and which goals. Requests can be cancelled, and accepted access can be revoked at any time." |
| 9 | 3:00 | Feedback | "Feedback from mentors appears here." |
| 10 | 3:10 | Sign out, sign in as `mentor@example.com` | "Now the mentor view." |
| 11 | 3:15 | Mentor home and Requests: accept one pending request, decline another | "The mentor sees new requests with the period, scope and goals, and accepts or declines them." |
| 12 | 3:40 | Shared students: open a student | "Only students who accepted sharing appear here, under the name they chose for mentors, and only for the shared period and scope." |
| 13 | 4:00 | Sign out, sign in as `admin@example.com` | "Last, the administrator." |
| 14 | 4:05 | Admin dashboard | "The administrator dashboard shows the platform totals." |
| 15 | 4:15 | Users: filter by role and status, search, edit a name; suspend a student with a reason, then reactivate | "Administrators manage students and mentors. Suspending an account needs a reason and also ends that user's open sharing." |
| 16 | 4:45 | Categories, Reports (content) and Announcements, briefly | "They also manage the default categories, reported content and announcements for mentors." |
| 17 | 5:00 | Optional phone-size view, then the login page | "The layout works on phones and desktops. Thank you for watching." |

## After recording

- Undo what the video created if the leader asks (delete the new activity; the leader can also reset the data with `npm run seed`).
- Upload the video as the team agreed and put its link in the Blackboard submission.
