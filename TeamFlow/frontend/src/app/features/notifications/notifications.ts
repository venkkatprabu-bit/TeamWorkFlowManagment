
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  NotificationsService,
  Notification
} from '../../core/services/notifications';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications.html',
  styleUrl: './notifications.css'
})
export class Notifications implements OnInit {

  notifications: Notification[] = [];

  isLoading = false;
  errorMessage = '';

  constructor(
    private notificationsService: NotificationsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.notificationsService.getNotifications().subscribe({
      next: (response) => {
        this.notifications = response.notifications;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Notifications error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to load notifications.';

        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  get unreadCount(): number {
    return this.notifications.filter(
      notification => !notification.is_read
    ).length;
  }

}
