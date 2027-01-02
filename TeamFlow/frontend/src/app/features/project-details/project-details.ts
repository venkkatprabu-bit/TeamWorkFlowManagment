import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Project, Team, Teams } from '../../core/services/teams';

@Component({
  selector: 'app-project-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './project-details.html',
  styleUrl: './project-details.css'
})
export class ProjectDetails implements OnInit {
  teamId = 0;
  projectId = 0;
  project: Project | null = null;
  teamName = '';
  canManageProject = false;

  isLoading = true;
  isSaving = false;
  isDeleting = false;
  isEditing = false;
  errorMessage = '';
  editError = '';
  successMessage = '';

  editName = '';
  editDescription = '';
  editDeadline = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private teamsService: Teams
  ) {}

  ngOnInit(): void {
    this.teamId = Number(this.route.snapshot.paramMap.get('teamId'));
    this.projectId = Number(this.route.snapshot.paramMap.get('projectId'));

    if (!Number.isInteger(this.teamId) || this.teamId <= 0 ||
        !Number.isInteger(this.projectId) || this.projectId <= 0) {
      this.errorMessage = 'Invalid team or project ID.';
      this.isLoading = false;
      return;
    }

    this.loadProject();
    this.loadTeam();
  }

  private loadProject(showLoading = true): void {
    if (showLoading) {
      this.isLoading = true;
    }
    this.errorMessage = '';

    this.teamsService.getProjectDetails(this.teamId, this.projectId).subscribe({
      next: ({ project }) => {
        this.project = project;
        this.setEditFields(project);
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Unable to load project details.';
        this.isLoading = false;
      }
    });
  }

  private loadTeam(): void {
    this.teamsService.getMyTeams().subscribe({
      next: ({ teams }) => {
        const team: Team | undefined = teams.find((item) => item.id === this.teamId);
        this.teamName = team?.name || `Team #${this.teamId}`;
        this.canManageProject = team?.role === 'admin' || team?.role === 'lead';
      },
      error: () => {
        this.teamName = `Team #${this.teamId}`;
      }
    });
  }

  private setEditFields(project: Project): void {
    this.editName = project.name;
    this.editDescription = project.description || '';
    this.editDeadline = project.deadline ? project.deadline.slice(0, 10) : '';
  }

  startEditing(): void {
    if (!this.project) {
      return;
    }
    this.setEditFields(this.project);
    this.editError = '';
    this.successMessage = '';
    this.isEditing = true;
  }

  cancelEditing(): void {
    this.isEditing = false;
    this.editError = '';
    if (this.project) {
      this.setEditFields(this.project);
    }
  }

  saveProject(): void {
    const name = this.editName.trim();
    if (!name) {
      this.editError = 'Project name is required.';
      return;
    }

    this.editError = '';
    this.successMessage = '';
    this.isSaving = true;

    this.teamsService.updateProject(this.teamId, this.projectId, {
      name,
      description: this.editDescription.trim(),
      deadline: this.editDeadline || null
    }).subscribe({
      next: () => {
        this.isSaving = false;
        this.isEditing = false;
        this.successMessage = 'Project updated successfully.';
        this.loadProject(false);
      },
      error: (error) => {
        this.editError = error.error?.message || 'Unable to update project.';
        this.isSaving = false;
      }
    });
  }

  deleteProject(): void {
    if (!this.project || this.isDeleting) {
      return;
    }

    if (!window.confirm(`Delete “${this.project.name}”? This cannot be undone.`)) {
      return;
    }

    this.isDeleting = true;
    this.errorMessage = '';
    this.teamsService.deleteProject(this.teamId, this.projectId).subscribe({
      next: () => {
        this.router.navigate(['/dashboard'], {
          state: { projectFeedback: 'Project deleted successfully.' }
        });
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Unable to delete project.';
        this.isDeleting = false;
      }
    });
  }
}
