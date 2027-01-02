
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface DashboardStats {
  total_projects: number;
  total_tasks: number;
  todo_tasks: number;
  in_progress_tasks: number;
  completed_tasks: number;
  total_members: number;
}

@Injectable({
  providedIn: 'root',
})
export class Dashboard {

  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getDashboardStats(teamId: number): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(
      `${this.apiUrl}/teams/${teamId}/dashboard`
    );
  }
}
