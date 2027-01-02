import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Team, TeamMember, Teams } from '../../core/services/teams';
import { SaveTaskRequest, Task, TaskPriority, TaskService, TaskStatus } from '../../core/services/task';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css'
})
export class Tasks implements OnInit {
  teams: Team[] = [];
  projects: { id: number; team_id: number; name: string; description: string | null; deadline: string | null; created_at: string }[] = [];
  members: TeamMember[] = [];
  tasks: Task[] = [];

  selectedTeamId: number | null = null;
  selectedProjectId: number | null = null;
  selectedTeam: Team | null = null;
  isLoadingTeams = false;
  isLoadingProjects = false;
  isLoadingTasks = false;
  isCreating = false;
  canManage = false;
  showCreateForm = false;
  errorMessage = '';
  successMessage = '';
  currentPage = 1;
  totalPages = 0;
  totalTasks = 0;

  statusFilter = '';
  priorityFilter = '';
  assigneeFilter = '';
  deadlineFilter = '';
  search = '';
  sortBy: 'created_at' | 'due_date' | 'priority' | 'status' = 'created_at';
  sortOrder: 'ASC' | 'DESC' = 'DESC';

  createTeamId: number | null = null;
  createProjectId: number | null = null;
  createProjects: typeof this.projects = [];
  createMembers: TeamMember[] = [];
  newTitle = '';
  newDescription = '';
  newAssigneeId: number | null = null;
  newStatus: TaskStatus = 'todo';
  newPriority: TaskPriority = 'medium';
  newDueDate = '';
  private requestedTeamId: number | null = null;
  private requestedProjectId: number | null = null;

  readonly statuses: { value: TaskStatus; label: string }[] = [
    { value: 'todo', label: 'To Do' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'done', label: 'Completed' }
  ];
  readonly priorities: TaskPriority[] = ['low', 'medium', 'high'];

  get manageableTeams(): Team[] {
    return this.teams.filter((team) => team.role === 'admin' || team.role === 'lead');
  }

  get selectedProjectName(): string {
    return this.projects.find((project) => project.id === this.selectedProjectId)?.name || 'Unknown project';
  }

  constructor(
    private teamsService: Teams,
    private taskService: TaskService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.successMessage = window.history.state?.taskFeedback || '';
    const teamId = Number(this.route.snapshot.paramMap.get('teamId'));
    const projectId = Number(this.route.snapshot.paramMap.get('projectId'));
    this.requestedTeamId = teamId > 0 ? teamId : null;
    this.requestedProjectId = projectId > 0 ? projectId : null;
    this.loadTeams();
  }

  loadTeams(): void {
    this.isLoadingTeams = true;
    this.teamsService.getMyTeams().subscribe({
      next: ({ teams }) => {
        this.teams = teams;
        this.isLoadingTeams = false;
        const requestedTeam = teams.find((team) => team.id === this.requestedTeamId);
        if (requestedTeam) {
          this.selectTeam(requestedTeam.id);
        } else if (teams.length) {
          this.selectTeam(teams[0].id);
        }
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Unable to load teams.';
        this.isLoadingTeams = false;
        this.cdr.markForCheck();
      }
    });
  }

  selectTeam(teamId: number): void {
    this.selectedTeamId = teamId;
    this.selectedTeam = this.teams.find((team) => team.id === teamId) || null;
    this.canManage = this.selectedTeam?.role === 'admin' || this.selectedTeam?.role === 'lead';
    this.selectedProjectId = null;
    this.projects = [];
    this.tasks = [];
    this.loadMembers(teamId);
    this.isLoadingProjects = true;
    this.teamsService.getTeamProjects(teamId).subscribe({
      next: ({ projects }) => {
        this.projects = projects;
        this.isLoadingProjects = false;
        const requestedProject = projects.find((project) => project.id === this.requestedProjectId);
        this.selectedProjectId = requestedProject?.id ?? projects[0]?.id ?? null;
        this.currentPage = 1;
        this.loadTasks();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Unable to load projects.';
        this.isLoadingProjects = false;
        this.cdr.markForCheck();
      }
    });
  }

  private loadMembers(teamId: number): void {
    this.teamsService.getTeamMembers(teamId).subscribe({
      next: ({ members }) => {
        this.members = members;
        this.cdr.markForCheck();
      },
      error: () => {
        this.members = [];
        this.cdr.markForCheck();
      }
    });
  }

  loadTasks(): void {
    if (this.selectedTeamId === null || this.selectedProjectId === null) {
      this.tasks = [];
      this.totalPages = 0;
      this.totalTasks = 0;
      return;
    }
    this.isLoadingTasks = true;
    this.errorMessage = '';
    this.taskService.getTasks(this.selectedTeamId, this.selectedProjectId, {
      status: this.statusFilter ? this.statusFilter as TaskStatus : undefined,
      priority: this.priorityFilter ? this.priorityFilter as TaskPriority : undefined,
      assigned_to: this.assigneeFilter ? Number(this.assigneeFilter) : undefined,
      due_date: this.deadlineFilter || undefined,
      search: this.search.trim() || undefined,
      sortBy: this.sortBy,
      order: this.sortOrder,
      page: this.currentPage,
      limit: 10
    }).subscribe({
      next: (response) => {
        this.tasks = response.tasks;
        this.currentPage = response.current_page;
        this.totalPages = response.total_pages;
        this.totalTasks = response.total_tasks;
        this.isLoadingTasks = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Unable to load tasks.';
        this.isLoadingTasks = false;
        this.cdr.markForCheck();
      }
    });
  }

  onTeamFilterChange(value: string): void {
    const teamId = Number(value);
    if (teamId) this.selectTeam(teamId);
  }

  onProjectFilterChange(value: string): void {
    this.selectedProjectId = Number(value) || null;
    this.currentPage = 1;
    this.loadTasks();
  }

  applyFilters(): void {
    this.currentPage = 1;
    this.loadTasks();
  }

  changePage(delta: number): void {
    const nextPage = this.currentPage + delta;
    if (nextPage >= 1 && nextPage <= this.totalPages) {
      this.currentPage = nextPage;
      this.loadTasks();
    }
  }

  createTeamChanged(value: string): void {
    this.createTeamId = Number(value) || null;
    this.createProjectId = null;
    this.createProjects = [];
    this.createMembers = [];
    if (this.createTeamId === null) return;
    this.teamsService.getTeamProjects(this.createTeamId).subscribe({
      next: ({ projects }) => {
        this.createProjects = projects;
        this.createProjectId = projects[0]?.id ?? null;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Unable to load projects.';
        this.cdr.markForCheck();
      }
    });
    this.teamsService.getTeamMembers(this.createTeamId).subscribe({
      next: ({ members }) => {
        this.createMembers = members;
        this.cdr.markForCheck();
      },
      error: () => {
        this.createMembers = [];
        this.cdr.markForCheck();
      }
    });
  }

  openCreateForm(): void {
    this.showCreateForm = true;
    this.errorMessage = '';
    if (this.selectedTeam && this.manageableTeams.some((team) => team.id === this.selectedTeamId)) {
      this.createTeamId = this.selectedTeam.id;
      this.createTeamChanged(String(this.createTeamId));
    } else if (this.manageableTeams.length) {
      this.createTeamChanged(String(this.manageableTeams[0].id));
    }
  }

  createTask(): void {
    if (this.createTeamId === null || this.createProjectId === null || !this.newTitle.trim()) {
      this.errorMessage = 'Select a team and project, and enter a task title.';
      return;
    }
    const role = this.teams.find((team) => team.id === this.createTeamId)?.role;
    if (role !== 'admin' && role !== 'lead') {
      this.errorMessage = 'Only team admins and leads can create tasks.';
      return;
    }
    this.isCreating = true;
    this.errorMessage = '';
    const payload: SaveTaskRequest = {
      title: this.newTitle.trim(),
      description: this.newDescription.trim(),
      assigned_to: this.newAssigneeId,
      status: this.newStatus,
      priority: this.newPriority,
      due_date: this.newDueDate || null
    };
    this.taskService.createTask(this.createTeamId, this.createProjectId, payload).subscribe({
      next: () => {
        this.successMessage = 'Task created successfully.';
        this.showCreateForm = false;
        this.newTitle = '';
        this.newDescription = '';
        this.newAssigneeId = null;
        this.newStatus = 'todo';
        this.newPriority = 'medium';
        this.newDueDate = '';
        if (this.selectedTeamId === this.createTeamId && this.selectedProjectId === this.createProjectId) {
          this.currentPage = 1;
          this.loadTasks();
        }
        this.isCreating = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Unable to create task.';
        this.isCreating = false;
        this.cdr.markForCheck();
      }
    });
  }

  updateStatus(task: Task, status: TaskStatus): void {
    if (!this.canManage || status === task.status || this.selectedTeamId === null || this.selectedProjectId === null) return;
    this.taskService.updateTask(this.selectedTeamId, this.selectedProjectId, task.id, { status }).subscribe({
      next: () => {
        this.successMessage = 'Task status updated.';
        this.loadTasks();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Unable to update task status.';
        this.cdr.markForCheck();
      }
    });
  }

  openTask(task: Task): void {
    this.router.navigate(['/teams', this.selectedTeamId, 'projects', task.project_id, 'tasks', task.id]);
  }

  taskStatusLabel(status: TaskStatus): string {
    return this.statuses.find((item) => item.value === status)?.label || status;
  }
}
