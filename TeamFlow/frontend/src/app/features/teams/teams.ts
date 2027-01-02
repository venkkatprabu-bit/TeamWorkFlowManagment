
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import {
  Teams as TeamsService,
  Team
} from '../../core/services/teams';

@Component({
  selector: 'app-teams',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './teams.html',
  styleUrl: './teams.css'
})
export class Teams implements OnInit {

  teams: Team[] = [];

  isLoading = false;
  errorMessage = '';

  constructor(
    private teamsService: TeamsService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadTeams();
  }

  loadTeams(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.teamsService.getMyTeams().subscribe({

      next: (response) => {
        this.teams = response.teams;
        this.isLoading = false;
        this.cdr.markForCheck();
      },

      error: (error) => {
        console.error('Load teams error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to load your teams.';

        this.isLoading = false;
        this.cdr.markForCheck();
      }

    });
  }

  openTeam(teamId: number): void {
    this.router.navigate(['/dashboard'], {
      queryParams: { teamId }
    });
  }

}
