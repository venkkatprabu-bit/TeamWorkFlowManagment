import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: number;
  project_id: number;
  title: string;
  description: string | null;
  assigned_to: number | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  created_at: string;
  assigned_user_name?: string | null;
  assigned_user_email?: string | null;
}

export interface TaskQuery {
  status?: TaskStatus;
  priority?: TaskPriority;
  assigned_to?: number;
  due_date?: string;
  search?: string;
  sortBy?: 'created_at' | 'due_date' | 'priority' | 'status';
  order?: 'ASC' | 'DESC';
  page?: number;
  limit?: number;
}

export interface TaskPage {
  message: string;
  total_tasks: number;
  current_page: number;
  limit: number;
  total_pages: number;
  tasks: Task[];
}

export interface TaskResponse {
  message: string;
  task: Task;
}

export interface SaveTaskRequest {
  title: string;
  description: string;
  assigned_to: number | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
}

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getTasks(teamId: number, projectId: number, query: TaskQuery = {}): Observable<TaskPage> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return this.http.get<TaskPage>(this.taskUrl(teamId, projectId), { params });
  }

  getTask(teamId: number, projectId: number, taskId: number): Observable<TaskResponse> {
    return this.http.get<TaskResponse>(`${this.taskUrl(teamId, projectId)}/${taskId}`);
  }

  createTask(teamId: number, projectId: number, data: SaveTaskRequest): Observable<TaskResponse> {
    return this.http.post<TaskResponse>(this.taskUrl(teamId, projectId), data);
  }

  updateTask(teamId: number, projectId: number, taskId: number, data: Partial<SaveTaskRequest>): Observable<TaskResponse> {
    return this.http.put<TaskResponse>(`${this.taskUrl(teamId, projectId)}/${taskId}`, data);
  }

  deleteTask(teamId: number, projectId: number, taskId: number): Observable<{ message: string; deleted_task: Task }> {
    return this.http.delete<{ message: string; deleted_task: Task }>(`${this.taskUrl(teamId, projectId)}/${taskId}`);
  }

  private taskUrl(teamId: number, projectId: number): string {
    return `${this.apiUrl}/teams/${teamId}/projects/${projectId}/tasks`;
  }
}
