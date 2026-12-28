# TeamFlow Development Log

Purpose: Track the implementation, decisions, verification status, and remaining work for TeamFlow.

## Project overview

TeamFlow is a team project management system. The repository currently contains a Node.js/Express backend using PostgreSQL, JWT, and bcrypt. The intended client is Angular, but no frontend source files are currently present in this project tree.

## Current repository structure

```text
TeamFlow/
  docs/TEAMFLOW_DEVELOPMENT_LOG.md
  backend/
    package.json
    package-lock.json
    src/
      app.js
      server.js
      config/db.js
      controllers/
        authController.js
        projectController.js
        teamController.js
        taskController.js
        activityLogController.js
        dashboardController.js
        userController.js
        notificationController.js
      middleware/
        authMiddleware.js
        roleMiddleware.js
      routes/
        authRoutes.js
        projectRoutes.js
        teamRoutes.js
        taskRoutes.js
        activityLogRoutes.js
        dashboardRoutes.js
        userRoutes.js
        notificationRoutes.js
```

## Backend foundation

Implemented in source:

- Express application with JSON request parsing and CORS restricted to `http://localhost:4200`.
- PostgreSQL connection pool configured from `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`.
- Startup database diagnostic query and server listener (default port 5000).
- ES module imports and `start`/`dev` scripts.
- Root API welcome endpoint at `GET /`.

Historical development notes report that PostgreSQL connectivity and the `teamflow_db` schema were verified. The current workspace inspection did not connect to the database or independently verify schema state. Keep credentials in an untracked `.env` file.

## Authentication

Endpoints:

| Method | Endpoint | Behavior |
| --- | --- | --- |
| POST | `/api/auth/register` | Validates required values and minimum password length, normalizes email, hashes the password, and inserts a user. |
| POST | `/api/auth/login` | Normalizes email, checks the password hash, and returns a JWT and safe user details. |
| GET | `/api/protected` | Temporary JWT middleware demonstration route. |

Authentication middleware requires a bearer token, verifies it using `JWT_SECRET`, and attaches the decoded payload to `req.user`. The login token uses `JWT_EXPIRES_IN` or a one-day default.

Historical notes report successful Postman checks for registration, login, and the temporary protected route. Those results are preserved as historical reports and were not rerun during this source inspection.

## Team APIs

All team routes require a valid JWT except where noted. Team role checks query `team_members` by both authenticated user ID and requested team ID.

| Method | Endpoint | Access in source |
| --- | --- | --- |
| POST | `/api/teams` | Authenticated user; creator becomes admin. |
| GET | `/api/teams/my-teams` | Authenticated user; returns their teams and membership roles. |
| GET | `/api/teams/:teamId` | Team admin, lead, or member. |
| GET | `/api/teams/:teamId/members` | Team admin, lead, or member. |
| POST | `/api/teams/:teamId/members` | Team admin; adds an existing user as member or lead. |
| DELETE | `/api/teams/:teamId/members/:userId` | Team admin; removes a member or lead, but protects admins from removal by this handler. |

Historical notes report successful tests for team creation, adding members, and retrieving member lists, including authorization failures. The listing, details, and removal handlers are present in source; no new verification was run as part of this update.

## Project APIs

All project routes require a JWT and a team-scoped role check.

| Method | Endpoint | Access in source |
| --- | --- | --- |
| POST | `/api/teams/:teamId/projects` | Admin or lead; creates a project. |
| GET | `/api/teams/:teamId/projects` | Admin, lead, or member; lists team projects. |
| GET | `/api/teams/:teamId/projects/:projectId` | Admin, lead, or member; returns a project in that team. |
| PUT | `/api/teams/:teamId/projects/:projectId` | Admin or lead; updates project fields. |
| DELETE | `/api/teams/:teamId/projects/:projectId` | Admin or lead; deletes a project. |

The controller checks required project names, date inputs, and team/project association for project detail, update, and delete queries. These handlers are implemented in source; endpoint behavior has not been independently tested during this update.

## Dependency and implementation findings

- `authController.js` imports `bcrypt`, but `bcrypt` is not declared in `TeamFlow/backend/package.json`. It appears in the repository-root `package.json`, which does not make it a declared backend dependency for a clean backend install. Add it to the backend manifest and refresh its lockfile before relying on isolated backend installation.
- The backend package manifest does not declare a test suite; its `test` script currently prints that no tests are configured.
- `GET /api/protected` is still registered in `app.js`; remove it when no longer needed for development.
- Several controllers have basic input checks, but validation and error handling are not centralized. `createTeam` acquires a database client before entering its `try` block, so a connection acquisition failure is not handled by that controller's catch block.
- At the time of the earlier inspection, no task routes/controllers were present. The task module has since been added; activity-log routes/controllers, database migration/schema files, and Angular frontend source files were not found in the inspected `TeamFlow` tree.
- The current source tree contains project controller and route files; they were absent in an earlier inspection and have since appeared as untracked workspace files. Preserve and commit them with the intended project changes.

## Roadmap

### Authentication and security

- [ ] Verify invalid and expired JWT behavior.
- [ ] Remove the temporary protected test endpoint when development testing is complete.
- [ ] Design logout/session revocation and refresh-token rotation if required.
- [ ] Review token storage, cookie/CSRF protections, and production configuration.
- [ ] Declare `bcrypt` in the backend package manifest and update the lockfile.

### Teams and projects

- [x] Team creation and creator membership as admin (implemented).
- [x] List the authenticated user's teams (implemented).
- [x] Retrieve team details and member lists (implemented).
- [x] Add existing users as team members or leads (implemented).
- [x] Remove team members/leads while protecting admin memberships (implemented).
- [x] Create, list, retrieve, update, and delete projects (implemented).
- [ ] Verify all team and project success, validation, and authorization paths.

### Tasks and activity

- [x] Implement task creation, listing by project, retrieval by ID, updates, and deletion (implemented and API-tested; see 11 December 2026 entry).
- [x] Enforce team-scoped task permissions: Admin and Lead can create/update/delete; Admin, Lead, and Member can view tasks.
- [x] Record task create/update/delete actions in `activity_logs` and expose authorized project/team activity history (implemented).

### Frontend and delivery

- [ ] Implement or locate the Angular frontend and connect authentication and application screens to the API.
- [ ] Handle authentication state, protected navigation, API errors, and expired sessions in the frontend.
- [ ] Add consistent request validation and centralized error handling.
- [ ] Add automated endpoint tests and API documentation.
- [ ] Document database setup, environment configuration, and deployment requirements.

## Update policy

Record implementation separately from verification. Mark an item implemented when source code exists; record it as verified only after running the relevant checks. Preserve historical test results with their stated context, and do not present them as newly rerun results.

## Progress entry — 11 December 2026

Timestamp: 9:39 AM IST (Asia/Kolkata)

### Task Management Module Completed

Implemented and successfully tested the task APIs under `/api/teams/:teamId/projects/:projectId/tasks`:

- **Create Task — POST** `/api/teams/:teamId/projects/:projectId/tasks`
- **Get All Tasks by Project — GET** `/api/teams/:teamId/projects/:projectId/tasks`
- **Get Task by ID — GET** `/api/teams/:teamId/projects/:projectId/tasks/:taskId`
- **Update Task — PUT** `/api/teams/:teamId/projects/:projectId/tasks/:taskId`
- **Delete Task — DELETE** `/api/teams/:teamId/projects/:projectId/tasks/:taskId`

Implementation includes JWT authentication, team-scoped role authorization, PostgreSQL persistence, and checks that the task's project belongs to the requested team. Admins and Leads may create, update, and delete tasks; Admins, Leads, and Members may view them. Task input validation covers title, priority, status, assigned user, and due date. The API test cases passed successfully.

### Git Branch Synchronization

- Completed the Task Management APIs on the `testing` branch (`a5a1fd2`, “Completed task management APIs”).
- Merged the completed `testing` branch into local `main`.
- The initial push was rejected as non-fast-forward because GitHub's `main` included the additional Pull Request #1 merge commit (`ef61b0e`).
- Fetched the latest remote changes and merged `origin/main` into local `main`.
- Created merge commit `56f7c6c` with message `Merge remote-tracking branch 'origin/main'`.
- Related history: `71009fd` — “implemented project creation and updation mechanism”; `b580c5d` — “mplemented authentication and team management APIs”; `ef61b0e` — “Merge pull request #1 from venkkatprabu-bit/testing”.
- Git status checked on 11 December 2026: local `main` is at `56f7c6c`, matching `origin/main` (0 ahead, 0 behind); local `testing` is at `a5a1fd2`, matching `origin/testing` (0 ahead, 0 behind). This records the current local tracking-ref state; no new fetch or push was run during this log update.

### Current Project Progress

Implemented and tested backend modules:

- Backend setup and PostgreSQL connection.
- User registration and login.
- JWT authentication.
- Team management and role-based access control.
- Project CRUD.
- Task CRUD.

Activity Logs implementation has not started. It is the next planned module.

## Progress entry — 26 December 2026

Timestamp: 7:23 PM IST (Asia/Kolkata)

### User Profile Management

Implemented JWT-protected profile endpoints:

- `GET /api/users/profile` retrieves the authenticated user's profile.
- `PUT /api/users/profile` updates name and email, normalizes email, and returns `409 Conflict` for a duplicate email.
- `PUT /api/users/change-password` verifies the current password with bcrypt, enforces an eight-character minimum for the new password, and hashes it with bcrypt cost factor 12.

### Task Management Enhancements

`GET /api/teams/:teamId/projects/:projectId/tasks` now supports:

- Filtering by `status`, `priority`, and `assigned_to`.
- Sorting by `created_at`, `due_date`, or `priority`, in `ASC` or `DESC` order.
- Pagination with `page` and `limit`; default limit is 10 and maximum limit is 100.
- A filtered `COUNT(*)` query for `total_tasks`, independent of the current page.
- Response metadata: `total_tasks`, `current_page`, `limit`, and `total_pages`; `total_pages` is zero when no matching tasks exist.

### Testing Evidence

The project update reports successful testing of GET profile, PUT profile, PUT change password, PostgreSQL verification of updated profile information, task filtering/sorting/pagination, and pagination metadata. These reported results were not rerun during this documentation update.

Activity log read routes and the team dashboard route are present in source. Activity Logs was previously listed as planned; this entry updates the current implementation status.
## Progress entry — 28 December 2026

Timestamp: 9:28 PM IST (Asia/Kolkata)

### Notifications

The notification management module is implemented for the notification centre:

- The project developer reports that the PostgreSQL `notifications` table was created. The current repository contains controller queries for this table but no schema or migration file documenting its DDL.
- `GET /api/notifications` retrieves the authenticated user's notifications.
- `GET /api/notifications/unread-count` returns the authenticated user's unread count.
- `PUT /api/notifications/:notificationId/read` marks one of the authenticated user's notifications as read.
- `PUT /api/notifications/read-all` marks all of the authenticated user's unread notifications as read.
- `DELETE /api/notifications/:notificationId` deletes one of the authenticated user's notifications.
- All notification operations use the JWT user ID in their database predicates. A user cannot manage another user's notifications; individual mark/delete operations return 404 when the notification is not owned by the caller.
- Automatic notification generation is intentionally deferred to a future version. The current scope is notification management through the notification centre.

No successful notification API test results were found in the existing project documentation, so this entry does not mark notification endpoints as tested.