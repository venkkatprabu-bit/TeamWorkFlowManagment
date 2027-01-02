
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  team_id: number | null;
  project_id: number | null;
  task_id: number | null;
  created_at: string;
}

export interface NotificationsResponse {
  message: string;
  total_notifications: number;
  notifications: Notification[];
}

@Injectable({
  providedIn: 'root'
})
export class NotificationsService {

  private apiUrl = `${environment.apiUrl}/notifications`;

  constructor(private http: HttpClient) {}

  getNotifications(): Observable<NotificationsResponse> {
    return this.http.get<NotificationsResponse>(this.apiUrl);
  }

  getUnreadCount(): Observable<{ unread_count: number }> {
    return this.http.get<{ unread_count: number }>(
      `${this.apiUrl}/unread-count`
    );
  }

  markAsRead(notificationId: number): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/${notificationId}/read`,
      {}
    );
  }

  markAllAsRead(): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/read-all`,
      {}
    );
  }

  deleteNotification(notificationId: number): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/${notificationId}`
    );
  }

}
