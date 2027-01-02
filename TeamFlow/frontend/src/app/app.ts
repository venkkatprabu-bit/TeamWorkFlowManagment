
import { Component } from '@angular/core';
import {
  Router,
  RouterOutlet,
  RouterLink,
  RouterLinkActive,
  NavigationEnd
} from '@angular/router';
import { filter } from 'rxjs';
import { Auth } from './core/services/auth';
import { OnInit, ChangeDetectorRef } from '@angular/core';
import { NotificationsService } from './core/services/notifications';
@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  showWorkspace = false;
  unreadCount = 0;
  constructor(private router: Router,private authService: Auth, 
    private notificationsService: NotificationsService,
     private cdr: ChangeDetectorRef) {
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe(() => {
      this.showWorkspace =
        this.router.url.startsWith('/dashboard') ||
        this.router.url.startsWith('/teams') ||
        this.router.url.startsWith('/projects') ||
        this.router.url.startsWith('/tasks') ||
        this.router.url.startsWith('/activity') ||
        this.router.url.startsWith('/notifications') ||
        this.router.url.startsWith('/profile');

      this.loadUnreadCount();
    });
  }
  logout(): void {
  this.authService.logout();
  this.showWorkspace = false;
  this.router.navigate(['/login']);
  }
  ngOnInit(): void {
  this.loadUnreadCount();
}

loadUnreadCount(): void {
  if (!this.authService.isLoggedIn()) {
    this.unreadCount = 0;
    return;
  }

  this.notificationsService.getUnreadCount().subscribe({
    next: (response) => {
      this.unreadCount = response.unread_count;
      this.cdr.markForCheck();
    },
    error: (error) => {
      console.error('Unread notification count error:', error);
    }
  });
}
}
