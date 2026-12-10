TeamFlow -- Development Progress & Implementation Log
Purpose: This document tracks the work completed on TeamFlow, the
decisions made, and the remaining implementation tasks. Update it as
development progresses.

### 1. Project Overview
Project: TeamFlow -- Team Project Management System

Technology stack - Frontend: Angular - Backend: Node.js,
Express.js - Database: PostgreSQL - Authentication: bcrypt and
JSON Web Tokens (JWT)

The system is intended to support teams, projects, tasks, user roles,
and activity tracking.
### 2. Backend Setup
Completed
- [x] Initialized the Node.js backend.
- [x] Configured the project to use ES modules ("type": "module").
- [x] Installed the core backend dependencies:
  - express
  - pg
  - dotenv
  - cors
- [x] Installed nodemon as a development dependency.
- [x] Added development and start scripts in package.json.
- [x] Added .env and node_modules/ to .gitignore.
- [x] Configured the PostgreSQL connection using pg.Pool.
- [x] Configured Express JSON parsing and CORS.
- [x] Started the backend successfully on port 5000.

### Current backend structure
backend/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── authController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   │   └── authRoutes.js
│   ├── app.js
│   └── server.js
├── .env
├── .gitignore
└── package.json
This structure will grow as additional features are implemented.


### 3. PostgreSQL Database
Completed
- [x] Created the teamflow_db database.
- [x] Created the following six tables in the intended database:
  - users
  - teams
  - team_members
  - projects
  - tasks
  - activity_logs
- [x] Confirmed that the backend can connect to PostgreSQL.
- [x] Confirmed that the public.users table is visible to the
  backend.
Database connection issue resolved
During setup, two databases with very similar names were present. The
backend was initially connected to the wrong database, which caused
PostgreSQL to report that the users relation did not exist.

The connection configuration was corrected to point to the database
containing the six project tables. The diagnostic query then returned
users_table: 'users'.

Important: Keep the correct database name in .env. Do not commit
database credentials.

### 4. User Registration
Endpoint: POST /api/auth/register
Implemented
- [x] Accepts name, email, and password.
- [x] Validates that all required fields are supplied.
- [x] Enforces a minimum password length of eight characters.
- [x] Normalizes the email by trimming whitespace and converting it to
  lowercase.
- [x] Checks whether the email is already registered.
- [x] Hashes the password using bcrypt with a work factor of 12.
- [x] Inserts the new user into PostgreSQL.
- [x] Returns the created user's ID, name, email, and creation
  timestamp.
- [x] Handles duplicate email and server errors.
Verification
- [x] Tested successfully in Postman.
- [x] Received 201 Created.
- [x] Received the message User registered successfully.
The API response does not return the stored password hash.

### 5. User Login and JWT Generation
Endpoint: POST /api/auth/login
Implemented
- [x] Accepts email and password.
- [x] Validates that both fields are supplied.
- [x] Normalizes the email.
- [x] Retrieves the matching user from PostgreSQL.
- [x] Uses bcrypt.compare() to compare the submitted password with
  the stored password hash.
- [x] Returns 401 Unauthorized for invalid credentials.
- [x] Generates a JWT using jwt.sign().
- [x] Includes the user's ID and email in the JWT payload.
- [x] Uses JWT_SECRET from the environment configuration.
- [x] Configures token expiry using JWT_EXPIRES_IN (with a one-day
  fallback in the current controller).
- [x] Returns the token and safe user details after successful login.
Dependencies and environment configuration
The jsonwebtoken package was installed.

The backend .env file includes configuration values for: -
JWT_SECRET - JWT_EXPIRES_IN

Use a long, randomly generated secret. Keep .env private and excluded
from version control.
Verification
- [x] Tested successfully in Postman.
- [x] Received 200 OK and Login successful.
- [x] Confirmed that a JWT was returned.

### 6. JWT Authentication Middleware
File: src/middleware/authMiddleware.js
Implemented
- [x] Reads the Authorization request header.
- [x] Requires the Bearer token scheme.
- [x] Extracts the JWT from the header.
- [x] Calls jwt.verify() with the configured secret.
- [x] Rejects missing, invalid, or expired tokens with
  401 Unauthorized.
- [x] Attaches the decoded token payload to req.user.
- [x] Calls next() when token verification succeeds.
Temporary protected test endpoint
Endpoint: GET /api/protected

A temporary route was added to test the middleware.
Verification
- [x] Request with a valid bearer token returned 200 OK.
- [x] The response included the decoded user information.
- [x] Request without a token returned 401 Unauthorized with
  Access denied. No token provided.
Cleanup note: Remove the temporary /api/protected route after the
middleware has been applied to the actual protected application routes.

### 7. Concepts Covered
The following concepts have been discussed during implementation:
- Express routes, controllers, and middleware.
- PostgreSQL connection pooling and database selection.
- Password hashing with bcrypt.
- Difference between bcrypt.hash() and bcrypt.compare().
- JWT creation with jwt.sign().
- JWT verification with jwt.verify().
- JWT payload, signature, issued-at (iat), and expiry (exp).
- Why tokens need an expiry time.
- Why a valid JWT does not automatically grant every permission.
- Difference between authentication and authorization.
- Why a stolen token can be used until it expires or is otherwise
  revoked.
- Why logout and token revocation require additional handling in a
  stateless JWT setup.

### 8. Pending Work / Development Roadmap
The items below are planned work, not completed features. Mark each item
complete only after implementation and testing.
Authentication and authorization
- [ ] Test invalid and expired JWT scenarios.
- [x] Implement role-based authorization (RBAC) with team-scoped role checks.
- [x] Define and enforce permissions for Admin, Team Lead, and Member roles for the implemented team-member APIs.
- [x] Retrieve roles from the server-side team_members table using both user_id and team_id.
- [x] Apply authentication and authorization middleware to the implemented team routes.
- [ ] Remove the temporary protected test endpoint.
- [ ] Design and implement logout/session revocation.
- [ ] Consider short-lived access tokens and refresh-token
  rotation/revocation.
- [ ] Review secure token storage and cookie/CSRF protections before
  production deployment.
Teams
- [x] Implement team creation; the creator is inserted as an admin in team_members.
- [ ] Implement team listing and team details.
- [x] Implement adding existing registered users to a team (Admin only).
- [ ] Implement removing team members.
- [x] Enforce team membership and role permissions for adding members and viewing member lists.
Projects
- [ ] Implement project creation.
- [ ] Implement project listing and details.
- [ ] Implement project updates and deletion.
- [ ] Enforce team-level access control.
Tasks
- [ ] Implement task creation.
- [ ] Implement task listing and filtering.
- [ ] Implement task assignment.
- [ ] Implement task status and priority updates.
- [ ] Implement task updates and deletion.
- [ ] Enforce permissions for task actions.
Activity tracking
- [ ] Record relevant user actions in activity_logs.
- [ ] Implement activity history retrieval.
- [ ] Restrict activity history to authorized users.
Frontend integration
- [ ] Connect Angular registration and login forms to the backend.
- [ ] Handle authentication state in the frontend.
- [ ] Add route guards for frontend navigation.
- [ ] Connect team, project, and task screens to backend APIs.
- [ ] Handle API errors and expired sessions.
Quality and delivery
- [ ] Add request validation consistently across APIs.
- [ ] Add centralized error handling.
- [ ] Test success and failure cases for each endpoint.
- [ ] Add API documentation.
- [ ] Review security, configuration, and deployment requirements.
- [ ] Prepare project documentation and setup instructions.

### 9. API Endpoints Implemented So Far
Method	Endpoint	Purpose	Status
POST	/api/auth/register	Register a user	Completed and tested
POST	/api/auth/login	Authenticate a user and issue a JWT	Completed and tested
GET	/api/protected	Temporary JWT middleware test	Tested; remove after integration
POST	/api/teams	Create a team and add creator as admin	Completed and tested
POST	/api/teams/:teamId/members	Add an existing user as member or lead	Completed and tested; Admin only
GET	/api/teams/:teamId/members	Retrieve team members	Completed and tested; Admin, Lead, and Member


Team API authorization test results
- [x] Team admin successfully added a registered user.
- [x] A team member attempting to add another user received 403 Forbidden.
- [x] Admin, Lead, and Member of the requested team successfully retrieved its member list (200 OK).
- [x] A user outside the requested team received 403 Forbidden when retrieving its member list.
- [x] A request without a JWT received 401 Unauthorized.
Important authorization behavior: Roles are team-specific. A user may have different roles in different teams. Authorization checks the authenticated user ID together with the requested team ID; being an admin in one team does not grant admin permissions in another.

### 10. Development Update Rules
Update this document whenever a feature or meaningful development task
is completed.

For each update: 1. Add the completed task under the relevant section.
2. Mark its checklist item as complete only after testing. 3. Add new
pending tasks when requirements become clear. 4. Record important
technical decisions and issues resolved. 5. Record the relevant API
endpoint and its test result when an API is completed. 6. Do not mark
planned or partially implemented work as completed.
Progress status
Completed so far: Backend foundation, PostgreSQL connection, registration and login, JWT authentication, team creation, team-scoped RBAC, adding team members, and retrieving team members. All listed team-member API authorization tests have passed.

Current next task: Implement team listing/details and member removal, then proceed to project APIs.