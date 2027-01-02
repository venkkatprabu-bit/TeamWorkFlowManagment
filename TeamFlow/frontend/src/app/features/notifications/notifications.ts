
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

  markAsRead(notification: Notification): void {
    if (notification.is_read) return;

    this.notificationsService.markAsRead(notification.id).subscribe({
      next: () => {
        notification.is_read = true;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Mark as read error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to mark notification as read.';
        this.cdr.markForCheck();
      }
    });
  }

  markAllAsRead(): void {
    if (this.unreadCount === 0) return;

    this.notificationsService.markAllAsRead().subscribe({
      next: () => {
        this.notifications = this.notifications.map(notification => ({
          ...notification,
          is_read: true
        }));

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Mark all as read error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to mark all notifications as read.';
        this.cdr.markForCheck();
      }
    });
  }

  deleteNotification(notification: Notification): void {
    const confirmed = window.confirm(
      'Are you sure you want to delete this notification?'
    );

    if (!confirmed) return;

    this.notificationsService.deleteNotification(notification.id).subscribe({
      next: () => {
        this.notifications = this.notifications.filter(
          item => item.id !== notification.id
        );

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Delete notification error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to delete notification.';
        this.cdr.markForCheck();
      }
    });
  }


}
