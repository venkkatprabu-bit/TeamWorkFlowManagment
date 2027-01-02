
import { Component } from '@angular/core';
import {
  Router,
  RouterOutlet,
  RouterLink,
  RouterLinkActive,
  NavigationEnd
} from '@angular/router';
import { filter } from 'rxjs';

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
export class App {

  showWorkspace = false;

  constructor(private router: Router) {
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
      });
  }
}
