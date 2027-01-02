import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Teams, Team, TeamDashboard, TeamMembersResponse, TeamMember,Project } from '../../core/services/teams';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})

export class Dashboard implements OnInit {

  teams: Team[] = [];
  selectedTeamId: number | null = null;

  isLoadingTeams = false;
  errorMessage = '';
  showCreateTeamForm = false;
  newTeamName = '';
  dashboardStats: TeamDashboard | null = null;
  isLoadingStats = false;
  statsError = '';
  teamMembers: TeamMember[] = [];
  isLoadingMembers = false;
  membersError = '';
  showAddMemberForm = false;

  newMemberUserId: number | null = null;
  newMemberRole = 'member';

  teamProjects: Project[] = [];
  isLoadingProjects = false;
  projectsError = '';
  showCreateProjectForm = false;

  newProjectName = '';
  newProjectDescription = '';
  newProjectDeadline = '';

  isCreatingProject = false;
  projectFeedback = '';
  constructor(private teamsService: Teams,private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.projectFeedback = window.history.state?.projectFeedback || '';
    this.loadMyTeams();
  }

  loadMyTeams(): void {
    console.log('1. Loading teams started');

    this.isLoadingTeams = true;
    this.errorMessage = '';

    this.teamsService.getMyTeams().subscribe({
      next: (response) => {
        console.log('2. API response received:', response);

        this.teams = response.teams;

        console.log('3. Teams assigned:', this.teams);

        if (this.teams.length > 0) {
        this.selectedTeamId = this.teams[0].id;
        this.loadTeamMembers(this.selectedTeamId);
        this.loadTeamDashboard(this.selectedTeamId);
        this.loadTeamProjects(this.selectedTeamId);
      } else {
        this.selectedTeamId = null;
        this.dashboardStats = null;
      }

      this.cdr.markForCheck();

        this.isLoadingTeams = false;
        this.cdr.markForCheck();

        console.log('4. Loading completed:', this.isLoadingTeams);
      },
      error: (error) => {
        console.error('API error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to load your teams.';

        this.isLoadingTeams = false;
        this.cdr.markForCheck();
      },
      complete: () => {
        console.log('5. API observable completed');
      }
    });
  }

    onTeamChange(teamId: number): void {
    this.selectedTeamId = Number(teamId);
    this.loadTeamProjects(this.selectedTeamId);
    this.loadTeamDashboard(this.selectedTeamId);
    this.loadTeamMembers(this.selectedTeamId);
  }
  createTeam(): void {
  const teamName = this.newTeamName.trim();

  if (!teamName) {
    this.errorMessage = 'Please enter a team name.';
    return;
  }

  this.errorMessage = '';

  this.teamsService.createTeam({ name: teamName }).subscribe({
    next: (response) => {
      console.log('Team created:', response);

      this.newTeamName = '';
      this.showCreateTeamForm = false;

      // Reload teams to include the newly created team
      this.loadMyTeams();
    },
    error: (error) => {
      console.error('Team creation error:', error);

      this.errorMessage =
        error.error?.message || 'Unable to create team.';
    }
    });
  }
  loadTeamDashboard(teamId: number): void {
  this.isLoadingStats = true;
  this.statsError = '';

  this.teamsService.getTeamDashboard(teamId).subscribe({
    next: (response) => {
      this.dashboardStats = response.dashboard;
      this.isLoadingStats = false;
      this.cdr.markForCheck();
    },
    error: (error) => {
      console.error('Dashboard stats error:', error);

      this.statsError =
        error.error?.message || 'Unable to load team statistics.';

      this.isLoadingStats = false;
      this.cdr.markForCheck();
    }
  });
  }
  loadTeamMembers(teamId: number): void {
  this.isLoadingMembers = true;
  this.membersError = '';

  this.teamsService.getTeamMembers(teamId).subscribe({
    next: (response) => {
      this.teamMembers = response.members;
      this.isLoadingMembers = false;
      this.cdr.markForCheck();
    },
    error: (error) => {
      console.error('Team members error:', error);

      this.membersError =
        error.error?.message || 'Unable to load team members.';

      this.isLoadingMembers = false;
      this.cdr.markForCheck();
    }
  });
}
addMember(): void {
  if (!this.selectedTeamId) {
    this.membersError = 'Please select a team.';
    return;
  }

  if (!this.newMemberUserId || this.newMemberUserId <= 0) {
    this.membersError = 'Please enter a valid user ID.';
    return;
  }

  this.membersError = '';

  this.teamsService.addTeamMember(
    this.selectedTeamId,
    {
      userId: this.newMemberUserId,
      role: this.newMemberRole
    }
  ).subscribe({
    next: (response) => {
      console.log('Member added:', response);

      this.showAddMemberForm = false;
      this.newMemberUserId = null;
      this.newMemberRole = 'member';

      this.loadTeamMembers(this.selectedTeamId!);
      this.loadTeamDashboard(this.selectedTeamId!);

      this.cdr.markForCheck();
    },
    error: (error) => {
      console.error('Add member error:', error);

      this.membersError =
        error.error?.message || 'Unable to add team member.';

      this.cdr.markForCheck();
    }
  });
}
removeMember(member: TeamMember): void {
  if (!this.selectedTeamId) {
    return;
  }

  const confirmed = confirm(
    `Are you sure you want to remove ${member.name} from this team?`
  );

  if (!confirmed) {
    return;
  }

  console.log('Selected member:', member);
  console.log('Team ID:', this.selectedTeamId);
  console.log('Member ID:', member.id);

  this.teamsService.removeTeamMember(
    this.selectedTeamId,
    member.id
  ).subscribe({
    next: (response) => {
      console.log(response.message);

      this.loadTeamMembers(this.selectedTeamId!);
      this.loadTeamDashboard(this.selectedTeamId!);

      this.cdr.markForCheck();
    },
    error: (error) => {
      console.error('Remove member error:', error);

      this.membersError =
        error.error?.message || 'Unable to remove team member.';

      this.cdr.markForCheck();
    }
  });
}
  loadTeamProjects(teamId: number): void {
  this.isLoadingProjects = true;
  this.projectsError = '';

  this.teamsService.getTeamProjects(teamId).subscribe({
    next: (response) => {
      this.teamProjects = response.projects;

      this.isLoadingProjects = false;
      this.cdr.markForCheck();
    },
    error: (error) => {
      console.error('Team projects error:', error);

      this.projectsError =
        error.error?.message || 'Unable to load projects.';

      this.isLoadingProjects = false;
      this.cdr.markForCheck();
    }
  });
}

createProject(): void {
  if (!this.selectedTeamId) {
    this.projectsError = 'Please select a team.';
    return;
  }

  if (!this.newProjectName.trim()) {
    this.projectsError = 'Project name is required.';
    return;
  }

  this.isCreatingProject = true;
  this.projectsError = '';

  const projectData = {
    name: this.newProjectName.trim(),
    description: this.newProjectDescription.trim(),
    deadline: this.newProjectDeadline
  };

  this.teamsService.createProject(
    this.selectedTeamId,
    projectData
  ).subscribe({
    next: (response) => {
      console.log(response.message);

      this.newProjectName = '';
      this.newProjectDescription = '';
      this.newProjectDeadline = '';

      this.showCreateProjectForm = false;
      this.isCreatingProject = false;

      this.loadTeamProjects(this.selectedTeamId!);
      this.loadTeamDashboard(this.selectedTeamId!);

      this.cdr.markForCheck();
    },
    error: (error) => {
      console.error('Create project error:', error);

      this.projectsError =
        error.error?.message || 'Unable to create project.';

      this.isCreatingProject = false;
      this.cdr.markForCheck();
    }
  });
}
}
