# Stacklab Project & Task Management System

A full-stack MERN implementation for the Stacklab technical assessment. It includes a React role-based workspace, Express REST API, MongoDB persistence, JWT authentication, task assignment notifications, activity history, analytics, and optimistic concurrency checks.

## Tech stack
- Frontend: React 18, Vite 6, React Router, Axios, Lucide icons
- Backend: Node.js (ES modules), Express 4, Mongoose 8
- Database: MongoDB Atlas or local MongoDB
- Security: JWT, bcryptjs password hashing, server-side role authorization
- Validation: Zod (middleware foundation) and model validation
- Tests: Jest + Supertest starter health integration test

## Roles and capabilities
| Role | Capabilities |
|---|---|
| Admin | View all projects/tasks, create managers and employees, assign project managers, analytics and activity history |
| Manager | Create projects, add employee members, create/assign tasks, view team activity and analytics for managed projects |
| Employee | View projects they belong to, view only assigned tasks, update task status, receive assignment notifications |

Public registration always creates an Employee. Admin accounts are provisioned from the backend command line; a user cannot self-select an elevated role.

## Requirements
- Node.js 20 or later (Node 22 LTS recommended)
- npm
- MongoDB Atlas cluster or local MongoDB instance

## Run locally
Open two terminal windows from the extracted `stacklab-project` directory.

### 1. Configure and start the backend
```bash
cd backend
cp .env.example .env
```
Edit `backend/.env` and set:
- `MONGO_URI` to your MongoDB connection string (include the database name, e.g. `stacklab_management`)
- `JWT_SECRET` to a random secret of at least 32 characters
- `CLIENT_URL=http://localhost:5173`
- `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` for the first administrator

Never commit `.env` or share database credentials. In MongoDB Atlas, allow your current IP under Network Access and create a database user under Database Access.

Then run:
```bash
npm install
npm run seed:admin
npm run dev
```
Backend base URL: `http://localhost:5000/api/v1`
Health check: `http://localhost:5000/api/v1/health`

`npm run seed:admin` creates the first Admin account once. It is safe to rerun; it reports if that email already exists.

### 2. Configure and start the frontend
In a second terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173`.

Frontend `.env`:
```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 3. First-time demonstration workflow
1. Sign in with the Admin email/password configured in `backend/.env`.
2. Open **Users → Add user** and create a Manager account and one or more Employee accounts.
3. Open **Projects → Create project**. Select the manager and employees who belong to the project.
4. Sign out and sign in as the Manager.
5. Open **Projects → New task** (or **My Tasks → New task**). Choose the project, employee, deadline, and priority.
6. Sign out and sign in as the assigned Employee. The project appears under Projects; the assigned work appears under My Tasks and Overview.
7. Update task status. The manager can review Activity and Analytics; the employee receives an in-app assignment notification.

A newly self-registered account has the Employee role. It will not see tasks until a Manager or Admin creates a project and assigns tasks to it. This is expected role-based behavior.

## Main UI modules
- Overview: project/task KPIs, upcoming tasks and project summary
- Projects: project list and manager/admin project creation
- My Tasks: role-scoped task list and task status updates
- Users: Admin-only user provisioning
- Notifications: in-app task assignment notifications and mark-as-read
- Activity: Admin/Manager audit history
- Analytics: Admin/Manager real database aggregates for status, priority, overdue tasks and employee performance

## API endpoints
All protected endpoints require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | Public; creates Employee |
| POST | `/auth/login` | Public |
| GET | `/auth/me` | Authenticated |
| GET | `/users` | Admin; Manager can list Employee accounts only |
| POST | `/users` | Admin |
| PATCH | `/users/:id` | Admin |
| GET/POST | `/projects` | Authenticated / Admin, Manager |
| PATCH | `/projects/:id` | Admin, owning Manager |
| GET/POST | `/tasks` | Authenticated / Admin, Manager |
| PATCH | `/tasks/:id` | Authorized assignee or project manager/Admin |
| DELETE | `/tasks/:id` | Project manager/Admin |
| GET | `/notifications` | Authenticated, own notifications |
| PATCH | `/notifications/:id/read` | Authenticated, own notification |
| GET | `/activities` | Admin, Manager |
| GET | `/analytics` | Admin, Manager |
| GET | `/health` | Public |

List endpoints accept pagination and supported filters such as `page`, `limit`, `sort`, `status`, `priority`, `project`, `assignee`, and `role` where applicable.

## Engineering decisions
- Passwords are hashed with bcryptjs; JWT carries the authenticated subject and role.
- Role checks and record-level ownership checks run on the server, not only in the UI.
- Employees can list/update only their own assigned tasks; Managers are scoped to projects they manage.
- Assignment writes an in-app Notification and an Activity record.
- Completing a task sets `completedAt`; reopening clears it.
- Overdue is derived from `deadline < now` while status is not Completed.
- Task schema enables Mongoose optimistic concurrency. The client sends the current `version` (`__v`) when updating; stale writes return HTTP 409 and must be refreshed/retried.
- Indexes support common role/status/assignee/deadline filters. List endpoints paginate to avoid unbounded reads.
- For production multi-document atomicity, use MongoDB transactions on a replica set, plus rate limiting, structured logs, monitoring, backups, HTTPS, refresh-token strategy and load testing.

## Tests and build
```bash
cd backend
npm test
```
Frontend production build:
```bash
cd frontend
npm run build
```

The included automated suite is a starter, not exhaustive coverage of every acceptance criterion. Extend it with auth/RBAC, invalid input, task lifecycle, notification, and stale-version integration tests before representing the system as production-ready.

## Known scope / honest limitations
- The app is an assessment implementation and needs end-to-end verification against your own MongoDB data and deployment configuration.
- MongoDB is used by explicit implementation choice; the assignment's relational-database emphasis is not met literally. Document the trade-off clearly in your submission.
- Automated tests currently cover only a small subset; add more negative and integration tests for full assessment coverage.
- MongoDB transactions, rate limiting, email delivery, file attachments, and full 1,000-user load testing are not implemented. Notifications are in-app as allowed by the assignment.
