
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  Teams as TeamsService,
  Team,
  Activity
} from '../../core/services/teams';

@Component({
  selector: 'app-activity-logs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './activity-logs.html',
  styleUrl: './activity-logs.css'
})
export class ActivityLogs implements OnInit {

  teams: Team[] = [];
  activities: Activity[] = [];

  selectedTeamId: number | null = null;

  isLoadingTeams = false;
  isLoadingActivities = false;

  errorMessage = '';

  constructor(
    private teamsService: TeamsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadTeams();
  }

  // Load teams belonging to the logged-in user
  loadTeams(): void {
    this.isLoadingTeams = true;
    this.errorMessage = '';

    this.teamsService.getMyTeams().subscribe({

      next: (response) => {
        this.teams = response.teams;
        this.isLoadingTeams = false;

        if (this.teams.length > 0) {
          this.selectedTeamId = this.teams[0].id;
          this.loadActivities(this.selectedTeamId);
        }

        this.cdr.markForCheck();
      },

      error: (error) => {
        console.error('Load teams error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to load teams.';

        this.isLoadingTeams = false;
        this.cdr.markForCheck();
      }

    });
  }

  // Load activity logs for selected team
  loadActivities(teamId: number): void {
    this.selectedTeamId = teamId;
    this.isLoadingActivities = true;
    this.errorMessage = '';

    this.teamsService.getTeamActivityLogs(teamId).subscribe({

      next: (response) => {
        this.activities = response.activities;
        this.isLoadingActivities = false;
        this.cdr.markForCheck();
      },

      error: (error) => {
        console.error('Activity logs error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to load activity logs.';

        this.isLoadingActivities = false;
        this.cdr.markForCheck();
      }

    });
  }

  // Handle team selection
  onTeamChange(event: Event): void {
    const teamId = Number(
      (event.target as HTMLSelectElement).value
    );

    if (teamId) {
      this.loadActivities(teamId);
    }
  }

}
