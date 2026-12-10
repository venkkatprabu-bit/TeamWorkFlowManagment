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
      middleware/
        authMiddleware.js
        roleMiddleware.js
      routes/
        authRoutes.js
        projectRoutes.js
        teamRoutes.js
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
- No task routes/controllers, activity-log routes/controllers, database migration/schema files, or Angular frontend source files were found in the inspected `TeamFlow` tree.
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

- [ ] Implement task creation, listing/filtering, assignment, updates, status/priority changes, and deletion.
- [ ] Enforce team-scoped permissions for task actions.
- [ ] Record relevant actions in `activity_logs` and expose authorized activity history.

### Frontend and delivery

- [ ] Implement or locate the Angular frontend and connect authentication and application screens to the API.
- [ ] Handle authentication state, protected navigation, API errors, and expired sessions in the frontend.
- [ ] Add consistent request validation and centralized error handling.
- [ ] Add automated endpoint tests and API documentation.
- [ ] Document database setup, environment configuration, and deployment requirements.

## Update policy

Record implementation separately from verification. Mark an item implemented when source code exists; record it as verified only after running the relevant checks. Preserve historical test results with their stated context, and do not present them as newly rerun results.
