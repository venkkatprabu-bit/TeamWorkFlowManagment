# TeamFlow Backend API Routes

Base URL for local development: `http://localhost:5000`.

Protected endpoints require `Authorization: Bearer <JWT>`. Team roles are loaded from `team_members` for the authenticated user and the `teamId` in the URL. The task-list endpoint supports filtering, sorting, and pagination query parameters. Notification routes do not define query parameters; other routes do not define query parameters.

## Authentication APIs

| API Name | HTTP Method | Endpoint | Authentication | Required Role |
| -------- | ----------- | -------- | -------------- | ------------- |
| Register User | POST | `/api/auth/register` | No | Public |
| Login User | POST | `/api/auth/login` | No | Public |
| Service Welcome | GET | `/` | No | Public |
| Protected Test Endpoint (temporary) | GET | `/api/protected` | JWT required | Any authenticated user |

### Register User

- **Purpose:** Create a user account; the password is hashed before storage.
- **Path/query parameters:** None.
- **Request body:**

```json
{
  "name": "Asha Kumar",
  "email": "asha@example.com",
  "password": "example-pass-123"
}
```

- **Success:** `201 Created`.
- **Important errors:** `400` missing fields or password shorter than eight characters; `409` email already registered; `500` server/database error.

### Login User

- **Purpose:** Verify credentials and issue a JWT.
- **Path/query parameters:** None.
- **Request body:**

```json
{
  "email": "asha@example.com",
  "password": "example-pass-123"
}
```

- **Success:** `200 OK`; response includes token and safe user details.
- **Important errors:** `400` missing email or password; `401` invalid credentials; `500` server error.

### Service Welcome

- **Purpose:** Return the API welcome message.
- **Path/query parameters and request body:** None.
- **Success:** `200 OK`.
- **Important errors:** No route-specific errors are defined.

### Protected Test Endpoint (temporary)

- **Purpose:** Demonstrate JWT authentication; this route is still registered in `app.js`.
- **Path/query parameters and request body:** None.
- **Success:** `200 OK` with decoded user payload.
- **Important errors:** `401 Unauthorized` when the bearer token is missing, invalid, or expired.

## Team Management APIs

The team router is mounted at `/api/teams`. Team creation and `my-teams` require any valid JWT. Other routes additionally check team membership and allowed role.

| API Name | HTTP Method | Endpoint | Authentication | Required Role |
| -------- | ----------- | -------- | -------------- | ------------- |
| Create Team | POST | `/api/teams` | JWT required | Any authenticated user |
| Add Team Member | POST | `/api/teams/:teamId/members` | JWT required | Admin |
| Remove Team Member | DELETE | `/api/teams/:teamId/members/:userId` | JWT required | Admin |
| Get My Teams | GET | `/api/teams/my-teams` | JWT required | Any authenticated user |
| Get Team Members | GET | `/api/teams/:teamId/members` | JWT required | Admin, Lead, Member |
| Get Team Details | GET | `/api/teams/:teamId` | JWT required | Admin, Lead, Member |

### Create Team

- **Purpose:** Create a team and add the authenticated creator as its Admin.
- **Path/query parameters:** None.
- **Request body:**

```json
{
  "name": "Product Team"
}
```

- **Success:** `201 Created`.
- **Important errors:** `400` missing or blank team name; `401` missing/invalid JWT; `500` database or server error.

### Add Team Member

- **Purpose:** Add an existing user to the team as a Member or Lead. The role defaults to `member`.
- **Path parameters:** `teamId` — positive integer team ID.
- **Query parameters:** None.
- **Request body:**

```json
{
  "userId": 42,
  "role": "lead"
}
```

`role` may be `member` or `lead`; an Admin cannot be assigned through this endpoint.

- **Success:** `201 Created`.
- **Important errors:** `400` invalid team/user ID or role; `401` invalid/missing JWT; `403` caller is not an Admin in this team; `404` team or user does not exist; `409` user is already a member; `500` server error.

### Remove Team Member

- **Purpose:** Remove a Member or Lead from a team. The controller prevents removing a team Admin.
- **Path parameters:** `teamId` — team ID; `userId` — user ID to remove.
- **Query parameters and request body:** None.
- **Success:** `200 OK`.
- **Important errors:** `400` invalid team or user ID; `401` invalid/missing JWT; `403` caller is not a team Admin; `404` target membership is absent or the target is an Admin; `500` server error.

### Get My Teams

- **Purpose:** List teams that include the authenticated user, with their role in each team.
- **Path/query parameters and request body:** None.
- **Success:** `200 OK`.
- **Important errors:** `401` invalid/missing JWT; `500` database or server error.

### Get Team Members

- **Purpose:** List members of a team, including their user details, role, and join time.
- **Path parameters:** `teamId` — positive integer team ID.
- **Query parameters and request body:** None.
- **Success:** `200 OK`.
- **Important errors:** `400` invalid team ID; `401` invalid/missing JWT; `403` caller is not a team member; `500` database or server error.

### Get Team Details

- **Purpose:** Return team details, the caller's role, and total member count.
- **Path parameters:** `teamId` — positive integer team ID.
- **Query parameters and request body:** None.
- **Success:** `200 OK`.
- **Important errors:** `400` invalid team ID; `401` invalid/missing JWT; `403` caller is not a team member; `404` team not found or caller is not a member; `500` database or server error.

## Project Management APIs

The project router is mounted at `/api`; its route paths begin with `/teams`, so the complete URLs below include that prefix. All project routes require a JWT and a role check for the URL's team.

| API Name | HTTP Method | Endpoint | Authentication | Required Role |
| -------- | ----------- | -------- | -------------- | ------------- |
| Create Project | POST | `/api/teams/:teamId/projects` | JWT required | Admin, Lead |
| Get Team Projects | GET | `/api/teams/:teamId/projects` | JWT required | Admin, Lead, Member |
| Get Project Details | GET | `/api/teams/:teamId/projects/:projectId` | JWT required | Admin, Lead, Member |
| Update Project | PUT | `/api/teams/:teamId/projects/:projectId` | JWT required | Admin, Lead |
| Delete Project | DELETE | `/api/teams/:teamId/projects/:projectId` | JWT required | Admin, Lead |

### Create Project

- **Purpose:** Create a project in the specified team.
- **Path parameters:** `teamId` — positive integer team ID.
- **Query parameters:** None.
- **Request body:** `name` is required; `description` and `deadline` are optional.

```json
{
  "name": "Website Refresh",
  "description": "Update the public website",
  "deadline": "2026-12-31"
}
```

- **Success:** `201 Created`.
- **Important errors:** `400` missing/blank project name or unparseable deadline; `401` invalid/missing JWT; `403` caller is not an Admin or Lead in this team; `404` team does not exist; `500` server/database error.

### Get Team Projects

- **Purpose:** List projects for the specified team.
- **Path parameters:** `teamId` — positive integer team ID.
- **Query parameters and request body:** None.
- **Success:** `200 OK`.
- **Important errors:** `400` invalid team ID; `401` invalid/missing JWT; `403` caller is not a team member; `500` database or server error.

### Get Project Details

- **Purpose:** Retrieve a project only when it belongs to the specified team.
- **Path parameters:** `teamId` — team ID; `projectId` — positive integer project ID.
- **Query parameters and request body:** None.
- **Success:** `200 OK`.
- **Important errors:** `400` invalid team or project ID; `401` invalid/missing JWT; `403` caller is not a team member; `404` project not found in that team; `500` database or server error.

### Update Project

- **Purpose:** Update project name, description, and/or deadline. Omitted fields are kept; `description` and `deadline` may be `null` to clear them.
- **Path parameters:** `teamId` — team ID; `projectId` — positive integer project ID.
- **Query parameters:** None.
- **Request body:** Send one or more fields.

```json
{
  "name": "Website Refresh Phase 2",
  "description": null,
  "deadline": "2027-01-31"
}
```

- **Success:** `200 OK`.
- **Important errors:** `400` invalid team/project ID, blank name, non-string description, or deadline not a valid `YYYY-MM-DD` date; `401` invalid/missing JWT; `403` caller is not an Admin or Lead; `404` project not found in that team; `500` server error.

### Delete Project

- **Purpose:** Delete a project belonging to the specified team.
- **Path parameters:** `teamId` — team ID; `projectId` — positive integer project ID.
- **Query parameters and request body:** None.
- **Success:** `200 OK`.
- **Important errors:** `400` invalid team/project ID; `401` invalid/missing JWT; `403` caller is not an Admin or Lead; `404` project not found in that team; `500` server error.

## Task Management APIs

The task router is mounted at `/api`; all task routes require JWT authentication and a team-scoped role check. Tasks are addressed through both their team and project.

| API Name | HTTP Method | Endpoint | Authentication | Required Role |
| -------- | ----------- | -------- | -------------- | ------------- |
| Create Task | POST | `/api/teams/:teamId/projects/:projectId/tasks` | JWT required | Admin, Lead |
| Get All Tasks by Project | GET | `/api/teams/:teamId/projects/:projectId/tasks` | JWT required | Admin, Lead, Member |
| Get Task by ID | GET | `/api/teams/:teamId/projects/:projectId/tasks/:taskId` | JWT required | Admin, Lead, Member |
| Update Task | PUT | `/api/teams/:teamId/projects/:projectId/tasks/:taskId` | JWT required | Admin, Lead |
| Delete Task | DELETE | `/api/teams/:teamId/projects/:projectId/tasks/:taskId` | JWT required | Admin, Lead |

### Create Task

- **Purpose:** Create a task in the project. A supplied assignee must belong to the specified team. Priority defaults to `medium`; status is not accepted by this create handler and uses the database default.
- **Path parameters:** `teamId` — team ID; `projectId` — project ID.
- **Query parameters:** None.
- **Request body:** `title` required; other fields optional.

```json
{
  "title": "Prepare release notes",
  "description": "Summarize changes for the release",
  "assigned_to": 42,
  "priority": "high",
  "due_date": "2026-12-20"
}
```

- **Success:** `201 Created`.
- **Important errors:** `400` invalid title, priority, assignee ID, due date, or assignee not in the team; `401` invalid/missing JWT; `403` caller is not an Admin or Lead; `404` project not found in the specified team; `500` server/database error.

### Get All Tasks by Project

- **Purpose:** List tasks in a project, including assigned user name and email, with optional filters, sorting, and pagination.
- **Path parameters:** `teamId` — team ID; `projectId` — project ID.
- **Query parameters:**
  - `status`: `todo`, `in_progress`, or `done`.
  - `priority`: `low`, `medium`, or `high`.
  - `assigned_to`: positive user ID.
  - `sortBy`: `created_at`, `due_date`, or `priority` (default `created_at`).
  - `order`: `ASC` or `DESC` (default `DESC`).
  - `page`: page number (default `1` when omitted or when parsing produces zero/NaN; positive integers are otherwise required).
  - `limit`: page size (default `10` when omitted or when parsing produces zero/NaN; positive integers up to `100` are otherwise required).
- **Request body:** None.
- **Success:** `200 OK`. The response includes `total_tasks` (all matching tasks across pages), `current_page`, `limit`, `total_pages`, and `tasks`. `total_pages` is `0` when there are no matching tasks.
- **Important errors:** `400` invalid team ID/filter/sort, fractional or negative pagination values, or a limit over `100`; `401` invalid/missing JWT; `403` caller is not a team member; `404` project not found in the specified team; `500` database or server error.

### Get Task by ID

- **Purpose:** Retrieve one task when its project belongs to the specified team.
- **Path parameters:** `teamId` — team ID; `projectId` — project ID; `taskId` — task ID.
- **Query parameters and request body:** None.
- **Success:** `200 OK`.
- **Important errors:** `400` invalid team ID; `401` invalid/missing JWT; `403` caller is not a team member; `404` project not found in team or task not found in project; `500` server/database error.

### Update Task

- **Purpose:** Update one or more task fields. Omitted fields remain unchanged; nullable `description`, `assigned_to`, and `due_date` can be cleared.
- **Path parameters:** `teamId` — team ID; `projectId` — project ID; `taskId` — task ID.
- **Query parameters:** None.
- **Request body:** All fields optional; at least one field is not explicitly required by the controller.

```json
{
  "title": "Finalize release notes",
  "description": "Include deployment details",
  "assigned_to": 42,
  "status": "in_progress",
  "priority": "high",
  "due_date": "2026-12-22"
}
```

Allowed status values are `todo`, `in_progress`, and `done`; allowed priorities are `low`, `medium`, and `high`.

- **Success:** `200 OK`.
- **Important errors:** `400` invalid title, status, priority, assignee ID/team membership, or due date; `401` invalid/missing JWT; `403` caller is not an Admin or Lead; `404` task not found in the specified project and team; `500` server/database error.

### Delete Task

- **Purpose:** Delete a task only when it belongs to the specified project and team.
- **Path parameters:** `teamId` — team ID; `projectId` — project ID; `taskId` — task ID.
- **Query parameters and request body:** None.
- **Success:** `200 OK`.
- **Important errors:** `400` invalid team ID; `401` invalid/missing JWT; `403` caller is not an Admin or Lead; `404` task not found in the specified project/team; `500` server/database error.

## Dashboard APIs

The dashboard router is mounted at `/api`; its endpoint requires a JWT and membership in the requested team.

| API Name | HTTP Method | Endpoint | Authentication | Required Role |
| -------- | ----------- | -------- | -------------- | ------------- |
| Get Team Dashboard | GET | `/api/teams/:teamId/dashboard` | JWT required | Admin, Lead, Member |

### Get Team Dashboard

- **Purpose:** Return project, task-status, and team-member counts for the team.
- **Path parameters:** `teamId` — positive integer team ID.
- **Query parameters and request body:** None.
- **Success:** `200 OK`.
- **Important errors:** `400` invalid team ID; `401` invalid/missing JWT; `403` caller is not a team member; `500` database or server error.

## User Profile Management APIs

The user router is mounted at `/api/users`. All endpoints require a JWT and operate on the authenticated user's account; no team role is required.

| API Name | HTTP Method | Endpoint | Authentication | Required Role |
| -------- | ----------- | -------- | -------------- | ------------- |
| Get User Profile | GET | `/api/users/profile` | JWT required | Any authenticated user |
| Update User Profile | PUT | `/api/users/profile` | JWT required | Any authenticated user |
| Change Password | PUT | `/api/users/change-password` | JWT required | Any authenticated user |

### Get User Profile

- **Purpose:** Retrieve the authenticated user's ID, name, email, and account creation time.
- **Path/query parameters and request body:** None.
- **Success:** `200 OK`.
- **Important errors:** `401` invalid/missing JWT; `404` user not found; `500` database or server error.

### Update User Profile

- **Purpose:** Update the authenticated user's name and email. Email is trimmed and lowercased; duplicate email addresses are rejected.
- **Path/query parameters:** None.
- **Request body:** Both fields are required.

```json
{
  "name": "Asha Kumar",
  "email": "asha.kumar@example.com"
}
```

- **Success:** `200 OK`.
- **Important errors:** `400` name or email is missing/empty; `401` invalid/missing JWT; `409` email is already registered; `500` database or server error.

### Change Password

- **Purpose:** Verify the current password, then hash and store the new password using bcrypt with cost factor 12.
- **Path/query parameters:** None.
- **Request body:**

```json
{
  "currentPassword": "old-example-pass",
  "newPassword": "new-example-pass-123"
}
```

- **Success:** `200 OK`.
- **Important errors:** `400` missing fields or new password shorter than eight characters; `401` invalid/missing JWT or incorrect current password; `404` user not found; `500` database or server error.

## Activity Logs APIs

The activity log router is mounted at `/api`. These routes require a JWT and membership in the requested team.

| API Name | HTTP Method | Endpoint | Authentication | Required Role |
| -------- | ----------- | -------- | -------------- | ------------- |
| Get Project Activity Logs | GET | `/api/teams/:teamId/projects/:projectId/activity-logs` | JWT required | Admin, Lead, Member |
| Get Team Activity Logs | GET | `/api/teams/:teamId/activity-logs` | JWT required | Admin, Lead, Member |

### Get Project Activity Logs

- **Purpose:** List activity records for a project, including the actor's name.
- **Path parameters:** `teamId` — team ID; `projectId` — project ID.
- **Query parameters and request body:** None.
- **Success:** `200 OK`, with `count` and `activities` fields.
- **Important errors:** `400` invalid team ID; `401` invalid/missing JWT; `403` caller is not a team member; `500` database or server error.

### Get Team Activity Logs

- **Purpose:** List activity records for all projects in a team, including project and actor names.
- **Path parameters:** `teamId` — positive integer team ID.
- **Query parameters and request body:** None.
- **Success:** `200 OK`, with `count` and `activities` fields.
- **Important errors:** `400` invalid team ID; `401` invalid/missing JWT; `403` caller is not a team member; `500` database or server error.
## Notifications APIs

The notification router is mounted at `/api/notifications`. All endpoints require a valid JWT. Every notification query is scoped to `req.user.id`; users can list, count, mark read, or delete only their own notifications. Attempts to mark or delete another user's notification return `404`, the same as an unknown notification ID.

| API Name | HTTP Method | Endpoint | Authentication | Required Role |
| -------- | ----------- | -------- | -------------- | ------------- |
| Get Notifications | GET | `/api/notifications` | JWT required | Authenticated user; own notifications only |
| Get Unread Notification Count | GET | `/api/notifications/unread-count` | JWT required | Authenticated user; own notifications only |
| Mark Notification as Read | PUT | `/api/notifications/:notificationId/read` | JWT required | Authenticated user; own notification only |
| Mark All Notifications as Read | PUT | `/api/notifications/read-all` | JWT required | Authenticated user; own notifications only |
| Delete Notification | DELETE | `/api/notifications/:notificationId` | JWT required | Authenticated user; own notification only |

### Get Notifications

- **Purpose:** Return the authenticated user's notifications, newest first.
- **Path/query parameters and request body:** None.
- **Success:** `200 OK`, with `total_notifications` and `notifications`.
- **Important errors:** `401` missing, invalid, or expired JWT; `500` database or server error.

### Get Unread Notification Count

- **Purpose:** Return the number of unread notifications owned by the authenticated user.
- **Path/query parameters and request body:** None.
- **Success:** `200 OK`, with `unread_count`.
- **Important errors:** `401` missing, invalid, or expired JWT; `500` database or server error.

### Mark Notification as Read

- **Purpose:** Set `is_read` to true for one notification owned by the authenticated user.
- **Path parameters:** `notificationId` — positive integer notification ID.
- **Query parameters and request body:** None.
- **Success:** `200 OK`, with the updated notification.
- **Important errors:** `400` invalid notification ID; `401` missing, invalid, or expired JWT; `404` notification does not exist or belongs to another user; `500` database or server error.

### Mark All Notifications as Read

- **Purpose:** Mark all currently unread notifications owned by the authenticated user as read.
- **Path/query parameters and request body:** None.
- **Success:** `200 OK`, with `updated_count`; returns zero when the user has no unread notifications.
- **Important errors:** `401` missing, invalid, or expired JWT; `500` database or server error.

### Delete Notification

- **Purpose:** Delete one notification owned by the authenticated user.
- **Path parameters:** `notificationId` — positive integer notification ID.
- **Query parameters and request body:** None.
- **Success:** `200 OK`, with `notification_id`.
- **Important errors:** `400` invalid notification ID; `401` missing, invalid, or expired JWT; `404` notification does not exist or belongs to another user; `500` database or server error.
## Route Counts

- **Total registered routes documented:** 31 (including `GET /` and the temporary `GET /api/protected` endpoint).
- **GET:** 15
- **POST:** 6
- **PUT:** 6
- **PATCH:** 0
- **DELETE:** 4

## Behavior to Verify

- `GET /api/protected` is explicitly a temporary test endpoint and remains registered in `app.js`.
- The task-list controller uses `Number(value) || default`, so nonnumeric and zero page/limit values fall back to defaults instead of returning `400`.
- Project activity log retrieval does not check that the project exists separately; a project with no matching activity rows can return `200` with an empty list.
- Task creation does not accept a `status` field; it relies on the database default. Confirm the `tasks.status` default in the deployed database if clients depend on a particular initial status.
- `GET /api/teams/:teamId/projects/:projectId/tasks` defines status, priority, assigned user, sort field/order, page, and limit query parameters. No other listed endpoint defines query parameters.
- Registration and login check required values but do not consistently validate their types before calling string methods; malformed field types may return `500` instead of `400`.
- Some team/project/task controllers rely on `authorizeTeamRoles` to validate `teamId`; the exact error response can therefore depend on middleware running before the controller.
- Route success status codes are based on the response calls in the current controllers; endpoint behavior against a live database was not exercised while preparing this document.
