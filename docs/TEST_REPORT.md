# Waqtuk — Phase 6 Test Report

Owner: Abdallah Al-Mogbel — 202340310 — Dev 3

## Test scope and deployment

- Original test date: 6 December 2026.
- Follow-up verification confirmed: 7 December 2026.
- Tested site: https://waqtuk-app.onrender.com
- Tested commit: a08af7b.
- Deployment commit supplied by the team.
- Tester: Abdallah Al-Mogbel.
- Coverage: all 22 application pages, the student, mentor and admin roles, desktop and phone testing.
- Follow-up scope: Calendar keyboard/accessibility regression and login with all three demo accounts after the password-hashing change.

The page-results table records the original tests completed on 6 December. The follow-up table records the verification of the updated deployment. The original test commit was not recorded; the original results are not presented as a complete rerun of all functionality on a08af7b.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Student | student@example.com | Password1 |
| Mentor | mentor@example.com | Password1 |
| Admin | admin@example.com | Password1 |

These are public demo credentials for mock accounts. The demo password remains Password1 after the change to scrypt password hashing.

The free backend may sleep after inactivity. Allow the first request to finish before testing subsequent requests.

## Original test environment

### Desktop

- Operating system: Windows 11 Version 26H2 (Build 26300.9974)
- Screen resolution: 1920 × 1200 pixels
- Browser window size measured in the console: 725 × 665
- Browser associated with that window-size measurement: not recorded
- Browsers tested:
  - Google Chrome 158.0.8127.108 (64-bit)
  - Microsoft Edge 158.0.4370.61 (64-bit)
  - Mozilla Firefox 161.0.1

### Phone 1 — iPhone 14 Pro

- Browser: Safari (iOS), updated to the latest version before testing
- Exact browser version: not recorded
- Exact iOS version: not recorded
- Screen size: 6.1 inches
- Screen resolution: 1179 × 2556 physical pixels
- Page dimensions: 393 × 852 CSS pixels, with default display zoom

### Phone 2 — Xiaomi 15 Ultra

- Browser: Google Chrome, updated to the latest version before testing
- Exact browser version: not recorded
- Operating system: HyperOS, updated to the latest available version before testing
- Exact HyperOS version: not recorded
- Screen size: 6.73 inches
- Screen resolution: 3200 × 1440 pixels (WQHD+)
- Pixel density: approximately 522 ppi
- Page width: approximately 384, based on the smallest screen width listed by Xiaomi
- Page height: not recorded

Screen sizes come from the manufacturers' published specifications and were not measured on the devices. The page width on the Xiaomi can change with the display size setting.

Both phones were tested, so the Live phone column covers both the iPhone 14 Pro and the Xiaomi 15 Ultra.

The device, browser and viewport used specifically for the follow-up verification were not separately recorded.

## Expected reference results

- Student dashboard: 34h 00m and 3 of 4 on track for 2–8 November 2026 on a freshly seeded database.
- Overlap error: `This time overlaps an existing activity (<date>, <start>–<end>).`
  - The date and times identify the conflicting activity.
- Future activity error: `Activities cannot be in the future.`
- Mentor access: only approved dates and goals are visible.
- Admin usage: results respond to the selected range.
- Fresh-seed admin reference values for 2–8 November 2026: 14, 3, 412, 27 and 5.

Shared demo data can change. Differences from seed totals are not automatically bugs; reference values apply to the stated period and freshly seeded data.

## Original live page results — 6 December 2026

For every page, the manual checks included keyboard operation, visible focus, labels, readable contrast, usable controls and no sideways scrolling at phone width.

The development-only `/components` route and wildcard redirect are not included in the 22 application pages.

| Page | Role | What was tested | Expected result | Live desktop | Live phone |
| --- | --- | --- | --- | --- | --- |
| 1. Login — `/` | Public; Student, Mentor, Admin | Open the site, log in with each account, reject incorrect credentials and open a protected deep link. | Correct role home opens after valid login; invalid credentials are rejected; protected pages require login; no hosting Not Found error. | Pass | Pass |
| 2. Dashboard — `/dashboard` | Student | Check the reference week, switch Day/Week/Month and refresh after adding a relevant activity. | Fresh-seed reference week shows 34h 00m and 3 of 4 on track; totals respond to the selected period and saved activity. | Pass | Pass |
| 3. Activities — `/activities` | Student | Submit overlapping and future activities; add, edit, refresh and delete a valid test activity. | Exact validation errors appear; invalid records are not saved; valid changes persist. | Pass | Pass |
| 4. Categories — `/categories` | Student | View default/personal categories and exercise personal-category creation, renaming and deletion restrictions. | Categories display correctly; allowed changes persist; restrictions produce clear feedback. | Pass | Pass |
| 5. Goals — `/goals` | Student | Change week, create/edit/delete a test goal and refresh after adding activity in its category and week. | Correct weekly goals appear; changes persist; relevant activity updates progress. | Pass | Pass |
| 6. Calendar — `/calendar` | Student | Navigate months, select days and activities, inspect details and locate a newly saved activity. | Activities appear on the correct dates; navigation and details work. The later structural accessibility fix is verified separately below. | Pass | Pass |
| 7. Reports — `/reports` | Student | Change the range, inspect totals/charts, refresh and open print preview. | Results match the range; saved activities are reflected; print content is readable; direct refresh works. | Pass | Pass |
| 8. Sharing — `/sharing` | Student | Send a request to Mentor C, inspect its scope/status and cancel it. | Correct scope and status appear; cancellation persists and does not grant access. | Pass | Pass |
| 9. Feedback — `/feedback` | Student | View mentor feedback and submit a test report using the report dialog. | Relevant feedback appears; valid reports submit; invalid input receives clear feedback. | Pass | Pass |
| 10. Profile — `/profile` | Student | Inspect details and test available editing and validation with a reversible change. | Correct identity appears; supported valid changes persist; invalid values are rejected. | Pass | Pass |
| 11. Mentor home — `/mentor` | Mentor | Inspect home data and follow links to requests and shared students. | Relevant mentor data appears and links open the correct pages. | Pass | Pass |
| 12. Mentor requests — `/mentor/requests` | Mentor | Accept an available pending request and refresh. | Acceptance persists and grants access only to the approved sharing scope. | Pass | Pass |
| 13. Shared students — `/mentor/students` | Mentor | Inspect approved students and open a student entry. | Accessible students reflect approved sharing; the correct details page opens. | Pass | Pass |
| 14. Shared student details — `/mentor/students/:id` | Mentor | Open an approved sharing request, inspect dates/goals and exercise available range controls. | Only approved dates and goals are visible; changing the range does not expose unapproved data. | Pass | Pass |
| 15. Mentor goal — `/mentor/goals/:id` | Mentor | Open an approved goal, submit feedback and check it from the student account. | Authorized goal details appear; valid feedback persists and is visible to the student; invalid input is rejected. | Pass | Pass |
| 16. Mentor announcements — `/mentor/announcements` | Mentor | View announcements and relevant admin-created test content. | Announcements intended for mentors display correctly. | Pass | Pass |
| 17. Mentor profile — `/mentor/profile` | Mentor | Inspect identity and test available editing/validation with a reversible change. | Correct mentor details appear; supported changes persist; invalid values receive clear feedback. | Pass | Pass |
| 18. Admin dashboard — `/admin` | Admin | Inspect reference usage and select a range containing different data. | Usage numbers respond correctly to the selected range. | Pass | Pass |
| 19. Users — `/admin/users` | Admin | Inspect users and exercise available filtering and management controls on a suitable test account. | User information and filtering are correct; allowed changes persist; restrictions are clear. | Pass | Pass |
| 20. Default categories — `/admin/categories` | Admin | Add/rename a test category, deactivate/reactivate it and inspect student-side effects. | Changes persist and active status is reflected appropriately. | Pass | Pass |
| 21. Reported content — `/admin/reports` | Admin | Find the student test report, inspect/filter it and apply a decision. | Report information is correct; the decision persists and produces the intended moderation result. | Pass | Pass |
| 22. Admin announcements — `/admin/announcements` | Admin | Create, edit, verify audience visibility and delete a test announcement. | Changes persist; visibility matches the audience; deleted content disappears after refresh. | Pass | Pass |

The `:id` in the shared-student route identifies a sharing request. The `:id` in the mentor-goal route identifies a goal.

## Follow-up verification — a08af7b

Abdallah confirmed completion of the requested follow-up verification on 7 December 2026.

| Check | Expected result | Result |
| --- | --- | --- |
| Student login | student@example.com with Password1 opens the student dashboard. | Pass |
| Mentor login | mentor@example.com with Password1 opens the mentor home. | Pass |
| Admin login | admin@example.com with Password1 opens the admin dashboard. | Pass |
| Calendar keyboard operation | Details is reachable and usable with the keyboard; activity details open correctly. | Pass |
| Calendar accessibility structure | Details uses a native button and the activity container no longer has role="button". | Pass |

The supplied source confirms that Calendar uses a separate Details control and removes the former role="button" wrapper. It also confirms that registration and seeding hash passwords using `server/shared/password.js`, while login uses `verifyPassword`.

Successful demo logins verify that authentication still works after the change. They do not, by themselves, constitute direct inspection of production database records.

CORS restriction was reported by the team. The source uses the configured client-origin list when provided. No separate CORS test result is claimed in this report.

## Summary

- Original live page tests: all 22 pages passed on desktop and both phones, as confirmed by Abdallah.
- Follow-up verification: all three demo logins and the Calendar keyboard/accessibility checks passed, as confirmed by Abdallah.
- Calendar and password findings: resolved for the documented defects; see KI-02 and KI-03 in `docs/KNOWN_ISSUES.md`.
- Remaining known limitation: backend cold-start delay.
- AI assistance: ChatGPT prepared and revised the documentation and inspected the supplied source. The authenticated live test results were provided by Abdallah.