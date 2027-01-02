
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import {
  Teams as TeamsService,
  Team,
  Project
} from '../../core/services/teams';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './projects.html',
  styleUrl: './projects.css'
})
export class Projects implements OnInit {

  teams: Team[] = [];
  projects: Project[] = [];

  selectedTeamId: number | null = null;

  isLoadingTeams = false;
  isLoadingProjects = false;

  errorMessage = '';

  constructor(
    private teamsService: TeamsService,
    private router: Router,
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
          this.loadProjects(this.selectedTeamId);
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

  // Load projects for the selected team
  loadProjects(teamId: number): void {
    this.selectedTeamId = teamId;
    this.isLoadingProjects = true;
    this.errorMessage = '';

    this.teamsService.getTeamProjects(teamId).subscribe({

      next: (response) => {
        this.projects = response.projects;
        this.isLoadingProjects = false;
        this.cdr.markForCheck();
      },

      error: (error) => {
        console.error('Load projects error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to load projects.';

        this.isLoadingProjects = false;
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
      this.loadProjects(teamId);
    }
  }

  // Open project details
  openProject(project: Project): void {
    this.router.navigate([
      '/teams',
      project.team_id,
      'projects',
      project.id
    ]);
  }

}
