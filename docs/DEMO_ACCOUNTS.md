# Demo accounts

Owner: Dev 4 (Saeed Ibrahim Alorayj). The accounts that graders and visitors can use on the live site. They are mock data from `src/data/users.json`, loaded by `npm run seed`; none of them belongs to a real person.

Live site: https://waqtuk-app.onrender.com (the main page opens without signing in).

## The three accounts to use

Every demo account has the password `Password1`.

| Role | Email | Password | Opens on |
| --- | --- | --- | --- |
| Student | `student@example.com` | `Password1` | `/dashboard` |
| Mentor | `mentor@example.com` | `Password1` | `/mentor` |
| Administrator | `admin@example.com` | `Password1` | `/admin` |

On a freshly seeded database the student dashboard shows **34h 00m** and **"3 of 4 on track"** for the week of 2 to 8 November 2026, and the administrator dashboard shows 14, 3, 412, 27 and 5. The app's "today" is fixed at **7 November 2026** in the mock data, so the pages show that week.

## Other accounts (same password)

| Email | Role | Useful for |
| --- | --- | --- |
| `student.b@example.com` to `student.d@example.com`, `student.f@example.com` | student | more students in the mentor and administrator pages |
| `student.e@example.com` | student, **suspended** | shows the message "Your account is suspended. Contact an administrator." |
| `mentor.b@example.com`, `mentor.c@example.com` | mentor | sending a sharing request from the student account (the student has a pending request to Mentor B, so use Mentor C) |

You can also create a new student or mentor account from the login page (Register).

## Good to know

- **The first request can take up to about 50 seconds.** The free back-end sleeps when idle, so open the site a minute before a demo; after the first login everything is fast (see `docs/KNOWN_ISSUES.md`, KI-01).
- **The data is shared.** Everyone who signs in with a demo account sees and changes the same data. The leader can reset it with `npm run seed` (`docs/DEPLOYMENT.md`).
- **The password is public on purpose.** It is mock data for testing. In the database every password is stored only as a salted scrypt hash (`server/shared/password.js`, see `docs/DEPLOYMENT.md`). Do not register on the live site with a password you use anywhere else.
- The two preview buttons of the login page (sign in without a password) exist only in local development and are not on the live site.
