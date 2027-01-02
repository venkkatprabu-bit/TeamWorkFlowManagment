
import { Routes } from '@angular/router';

import { Dashboard } from './features/dashboard/dashboard';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { ProjectDetails } from './features/project-details/project-details';
import { Teams } from './features/teams/teams';
import { Projects } from './features/projects/projects';
import { Tasks } from './features/tasks/tasks';
import { TaskDetails } from './features/tasks/task-details';
import { ActivityLogs } from './features/activity-logs/activity-logs';
import { Notifications } from './features/notifications/notifications';
export const routes: Routes = [
  {
    path: 'login',
    component: Login
  },
  {
  path: 'register',
  component: Register
  },
  {
    path: 'dashboard',
    component: Dashboard
  },
  {
  path: 'teams',
  component: Teams
  },
  {
  path: 'projects',
  component: Projects
  },
  {
  path: 'activity-logs',
  component: ActivityLogs
  },
  {
  path: 'notifications',
  component: Notifications
  },
  {
    path: 'tasks',
    component: Tasks
  },
  {
    path: 'teams/:teamId/projects/:projectId/tasks',
    component: Tasks
  },
  {
    path: 'teams/:teamId/projects/:projectId/tasks/:taskId',
    component: TaskDetails
  },
  {
    path: 'teams/:teamId/projects/:projectId',
    component: ProjectDetails
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'login'
  }

];
