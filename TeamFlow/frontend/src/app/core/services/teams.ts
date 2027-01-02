
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CreateTeamRequest {
  name: string;
}

export interface CreateTeamResponse {
  message: string;
  team: {
    id: number;
    name: string;
    created_by: number;
    created_at: string;
  };
  membership: {
    user_id: number;
    role: string;
  };
}
export interface Team {
  id: number;
  name: string;
  created_by: number;
  created_at: string;
  role: string;
  joined_at: string;
}

export interface MyTeamsResponse {
  message: string;
  teams: Team[];
}
export interface TeamDashboard {
  total_projects: string;
  total_tasks: string;
  todo_tasks: string;
  in_progress_tasks: string;
  completed_tasks: string;
  total_members: string;
}

export interface TeamDashboardResponse {
  message: string;
  dashboard: TeamDashboard;
}
export interface TeamMember {
  id: number;
  name: string;
  email: string;
  role: string;
  joined_at: string;
}
export interface TeamMembersResponse {
  message: string;
  members: TeamMember[];
}
export interface AddTeamMemberRequest {
  userId: number;
  role: string;
}
export interface AddTeamMemberResponse {
  message: string;
  member?: TeamMember;
}
export interface Project {
  id: number;
  team_id: number;
  name: string;
  description: string | null;
  deadline: string | null;
  created_at: string;
}

export interface TeamProjectsResponse {
  message: string;
  projects: Project[];
}
export interface CreateProjectRequest {
  name: string;
  description: string;
  deadline: string;
}
export interface ProjectResponse {
  message: string;
  project: Project;
}
export interface UpdateProjectRequest {
  name?: string;
  description?: string | null;
  deadline?: string | null;
}

export interface Activity {
  id: number;
  task_id: number | null;
  project_id: number;
  project_name: string;
  user_id: number;
  user_name: string;
  action: string;
  created_at: string;
}

export interface ActivityLogsResponse {
  message: string;
  count: number;
  activities: Activity[];
}

@Injectable({
  providedIn: 'root',
})
export class Teams {

  private apiUrl = `${environment.apiUrl}/teams`;

  constructor(private http: HttpClient) {}

  // Retrieve all teams belonging to the logged-in user
  getMyTeams(): Observable<MyTeamsResponse> {
    return this.http.get<MyTeamsResponse>(
      `${this.apiUrl}/my-teams`,
      {
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      }
    );
  }
  createTeam(data: CreateTeamRequest): Observable<CreateTeamResponse> {
  return this.http.post<CreateTeamResponse>(
    this.apiUrl,
    data
  );
}
getTeamDashboard(teamId: number): Observable<TeamDashboardResponse> {
  return this.http.get<TeamDashboardResponse>(
    `${this.apiUrl}/${teamId}/dashboard`
  );
}
getTeamMembers(teamId: number): Observable<TeamMembersResponse> {
  return this.http.get<TeamMembersResponse>(
    `${this.apiUrl}/${teamId}/members`
  );
}
addTeamMember(
  teamId: number,
  data: AddTeamMemberRequest
): Observable<AddTeamMemberResponse> {
  return this.http.post<AddTeamMemberResponse>(
    `${this.apiUrl}/${teamId}/members`,
    data
  );
}
removeTeamMember(
  teamId: number,
  userId: number
): Observable<{ message: string }> {
  return this.http.delete<{ message: string }>(
    `${this.apiUrl}/${teamId}/members/${userId}`
  );
}
getTeamProjects(
  teamId: number
): Observable<TeamProjectsResponse> {
  return this.http.get<TeamProjectsResponse>(
    `${this.apiUrl}/${teamId}/projects`
  );
}
createProject(
  teamId: number,
  data: CreateProjectRequest
): Observable<ProjectResponse> {
  return this.http.post<ProjectResponse>(
    `${this.apiUrl}/${teamId}/projects`,
    data
  );
}
getProjectDetails(teamId: number, projectId: number): Observable<ProjectResponse> {
  return this.http.get<ProjectResponse>(
    `${this.apiUrl}/${teamId}/projects/${projectId}`
  );
}
updateProject(
  teamId: number,
  projectId: number,
  data: UpdateProjectRequest
): Observable<ProjectResponse> {
  return this.http.put<ProjectResponse>(
    `${this.apiUrl}/${teamId}/projects/${projectId}`,
    data
  );
}
deleteProject(
  teamId: number,
  projectId: number
): Observable<ProjectResponse> {
  return this.http.delete<ProjectResponse>(
    `${this.apiUrl}/${teamId}/projects/${projectId}`
  );
}

getTeamActivityLogs(
  teamId: number
): Observable<ActivityLogsResponse> {
  return this.http.get<ActivityLogsResponse>(
    `${this.apiUrl}/${teamId}/activity-logs`
  );
}

}
