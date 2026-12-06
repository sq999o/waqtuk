### Dev 3: Abdallah Al-Mogbel (goals, feedback and moderation)

- **AI tools used (name and version, or "none"):**
  - OpenAI ChatGPT (GPT-6 family, including GPT-6.2), used through the ChatGPT web interface during Phase 5 development in November and December 2026. The exact model version of the first conversation is unconfirmed. ChatGPT generated code primarily as text, which I manually integrated into the repository.

- **What I used them for (design, code, tests, docs, debugging):**
  - Understanding the Phase 5 requirements, API contracts, database models, shared helpers and Dev 3 responsibilities.
  - Providing guidance for setting up the backend, MongoDB and Git branch.
  - Generating and revising server-side validators for goals, feedback, reports, moderation decisions and shared date ranges.
  - Identifying and preserving existing Phase 4 error messages and proposing messages for new validation cases.
  - Generating all 11 REST API endpoints assigned to Dev 3.
  - Generating REST Client requests for successful operations, validation errors, authentication, ownership, sharing permissions and moderation.
  - Writing API documentation, including request and response examples, status codes and error messages.
  - Generating frontend API functions using the starter kit's HTTP helper.
  - Connecting the Goals, Feedback, MentorGoal, MentorStudent and AdminReports pages and their related dialogs to the backend.
  - Reviewing integration requirements, identifying limitations and providing testing guidance.
  - Providing Git commands, commit messages and troubleshooting Git errors.
  - Preparing this AI usage declaration based on both Phase 5 development conversations.

- **Files where AI helped (paths):**
  - Backend validation: `server/validators/goal.js`.
  - Backend routes: `server/routes/goals.js`.
  - API testing: `server/http/goals.http`.
  - API documentation: `docs/api-goals.md`.
  - Frontend API functions: `src/api/goals.js`.
  - Student pages and forms: `src/pages/student/Goals.jsx`, `src/pages/student/goals/GoalFormModal.jsx`, `src/pages/student/Feedback.jsx` and `src/pages/student/feedback/ReportDialog.jsx`.
  - Mentor pages: `src/pages/mentor/MentorGoal.jsx` and `src/pages/mentor/MentorStudent.jsx`.
  - Administrator page: `src/pages/admin/AdminReports.jsx`.
  - AI usage documentation: `ai-usage/phase5-dev3.md`.

- **What I checked or changed myself:**
  - I specified the requirements, validation rules, validation order, ownership restrictions, response formats and error messages for each implementation task.
  - I instructed ChatGPT to follow the Phase 5 work split, code guide and dependencies document and to use the concepts covered in zyBooks chapters 6 and 7.
  - I required the original Phase 4 error messages to remain unchanged and requested appropriate replacements for validation messages that were missing.
  - I manually integrated the AI-generated code into the repository.
  - I limited the implementation to my assigned files and required the frozen starter kit, AuthContext, DataContext and other developers' files to remain unchanged.
  - I required the frontend integration to preserve the existing Phase 4 markup and CSS, display server error messages unchanged and reload data after successful operations.
  - I tested the application locally using MongoDB and the backend server. From the repository root, I used `cd server`, `npm run seed`, `npm test` and `npm start`. I started the React frontend separately using `npm run dev` from the repository root.
  - I tested the API endpoints and connected frontend pages in the locally hosted environment.
  - ChatGPT also provided validation checks, tests using stubbed dependencies and testing procedures during development. These were separate from my live local testing.
  - I requested separate Git commits for implementation tasks and AI attribution in commit messages containing AI-assisted code.

- **I can explain every line I committed:** Yes

- **Evidence:** Both Phase 5 ChatGPT development conversations are included in my individual AI evidence submission. The conversations document the prompts, generated code, revisions, implementation explanations and testing guidance. The AI-generated code was primarily provided as text and manually integrated into the repository.
Edit only this file. The team leader copies the four files into the "Phase 5 - Back-End" section of AI_USAGE.md at submission time.
Never write a connection string, key or .env line here or in any AI tool: write [REDACTED].

- **AI tools used (name and version, or "none"):**
- **What I used them for (design, code, tests, docs, debugging):**
- **Files where AI helped (paths):**
- **What I checked or changed myself:**
- **I can explain every line I committed:** yes / no
