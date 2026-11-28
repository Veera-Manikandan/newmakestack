# Project status

The repository now includes a role-based React workspace for Overview, Projects, My Tasks, Admin Users, Notifications, Activity and Analytics, plus the Express/Mongoose API foundation.

## Verify before submission
- Configure a fresh MongoDB credential in `backend/.env`; do not commit it.
- Run backend and frontend locally and complete the Admin → Manager → Employee workflow in README.
- Run `npm test` and `npm run build`.
- Exercise invalid login, forbidden role access, task status transitions and stale task-version conflict.
- Add further integration tests and deployment configuration as time permits.

## Known limitations
This is an assessment-ready implementation baseline, not a production-certified service. The included tests are not exhaustive; multi-document transactions, rate limiting, load tests for 1,000 concurrent users and production observability remain follow-up work. The assignment discusses relational design, while this implementation follows the user's selected MERN/MongoDB stack; explain this trade-off in the submission.
