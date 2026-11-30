# Task analytics implementation

This update extends the existing Stacklab application without replacing its authentication, project, task, notification, or activity modules.

## Changes

- Analytics endpoint now supports Admin, Manager, and Employee roles.
- Analytics data is scoped by role: Admin sees all tasks, Manager sees tasks in managed projects, Employee sees only assigned tasks.
- Added explicit counts for To Do, In Progress, Review, Completed, Pending (To Do + Review), overdue, and completion rate.
- Added optional `from` and `to` query parameters to filter analytics by task creation date.
- Frontend dashboard displays pending and in-progress counts.
- Analytics view is available to employees as well as managers/admins; employee performance table remains manager/admin only.
- Added date filtering and CSV export for the currently loaded task list.

## Deploy

1. Review the changes locally.
2. Run `npm ci && npm run build` in `frontend`.
3. Run `npm test` in `backend`.
4. Commit and push to the existing `main` branch.
5. Confirm Render and Vercel deployments complete, then test with Admin, Manager, and Employee accounts.

Pending means tasks in `To Do` or `Review`. In Progress is reported separately. Date filters use task `createdAt` dates, not deadlines.
