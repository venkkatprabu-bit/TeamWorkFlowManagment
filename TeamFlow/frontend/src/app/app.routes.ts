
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
import { Profile } from './features/profile/profile';
import { authGuard } from './core/guards/auth-guard';
import { guestGuard } from './core/guards/guest';
export const routes: Routes = [
  {
    path: 'login',
    component: Login,
    canActivate: [guestGuard]
  },
  {
    path: 'register',
    component: Register,
    canActivate: [guestGuard]
  },
  { path: 'dashboard', 
    component: Dashboard, 
    canActivate: [authGuard] },
  {
    path: 'teams',
    component: Teams,
    canActivate: [authGuard] 
  },
  {
    path: 'projects',
    component: Projects,
    canActivate: [authGuard] 
  },
  {
    path: 'activity-logs',
    component: ActivityLogs,
    canActivate: [authGuard] 
  },
  {
    path: 'notifications',
    component: Notifications,
    canActivate: [authGuard] 
  },
  {
  path: 'profile',
  component: Profile,
  canActivate: [authGuard] 
  },
  {
    path: 'tasks',
    component: Tasks,
    canActivate: [authGuard] 
  },
  {
    path: 'teams/:teamId/projects/:projectId/tasks',
    component: Tasks,
    canActivate: [authGuard] 
  },
  {
    path: 'teams/:teamId/projects/:projectId/tasks/:taskId',
    component: TaskDetails,
    canActivate: [authGuard] 
  },
  {
    path: 'teams/:teamId/projects/:projectId',
    component: ProjectDetails,
    canActivate: [authGuard] 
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
