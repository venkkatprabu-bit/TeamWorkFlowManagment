import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Project, Team, TeamMember, Teams } from '../../core/services/teams';
import { SaveTaskRequest, Task, TaskPriority, TaskService, TaskStatus } from '../../core/services/task';

@Component({
  selector: 'app-task-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './task-details.html',
  styleUrl: './task-details.css'
})
export class TaskDetails implements OnInit {
  teamId = 0;
  projectId = 0;
  taskId = 0;
  task: Task | null = null;
  team: Team | null = null;
  project: Project | null = null;
  members: TeamMember[] = [];
  canManage = false;
  isLoading = true;
  isSaving = false;
  isDeleting = false;
  isEditing = false;
  errorMessage = '';
  editError = '';
  successMessage = '';

  title = '';
  description = '';
  assignedTo: number | null = null;
  status: TaskStatus = 'todo';
  priority: TaskPriority = 'medium';
  dueDate = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private taskService: TaskService,
    private teamsService: Teams,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.teamId = Number(this.route.snapshot.paramMap.get('teamId'));
    this.projectId = Number(this.route.snapshot.paramMap.get('projectId'));
    this.taskId = Number(this.route.snapshot.paramMap.get('taskId'));
    if ([this.teamId, this.projectId, this.taskId].some((id) => !Number.isInteger(id) || id <= 0)) {
      this.errorMessage = 'Invalid team, project, or task ID.';
      this.isLoading = false;
      return;
    }
    this.loadTask();
    this.loadContext();
  }

  private loadTask(): void {
    this.taskService.getTask(this.teamId, this.projectId, this.taskId).subscribe({
      next: ({ task }) => {
        this.task = task;
        this.setFields(task);
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Unable to load task details.';
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  private loadContext(): void {
    this.teamsService.getMyTeams().subscribe({
      next: ({ teams }) => {
        this.team = teams.find((item) => item.id === this.teamId) || null;
        this.canManage = this.team?.role === 'admin' || this.team?.role === 'lead';
        this.cdr.markForCheck();
      },
      error: () => undefined
    });
    this.teamsService.getTeamProjects(this.teamId).subscribe({
      next: ({ projects }) => {
        this.project = projects.find((item) => item.id === this.projectId) || null;
        this.cdr.markForCheck();
      },
      error: () => undefined
    });
    this.teamsService.getTeamMembers(this.teamId).subscribe({
      next: ({ members }) => {
        this.members = members;
        this.cdr.markForCheck();
      },
      error: () => undefined
    });
  }

  private setFields(task: Task): void {
    this.title = task.title;
    this.description = task.description || '';
    this.assignedTo = task.assigned_to;
    this.status = task.status;
    this.priority = task.priority;
    this.dueDate = task.due_date ? task.due_date.slice(0, 10) : '';
  }

  startEditing(): void {
    if (!this.task) return;
    this.setFields(this.task);
    this.editError = '';
    this.successMessage = '';
    this.isEditing = true;
  }

  cancelEditing(): void {
    this.isEditing = false;
    this.editError = '';
    if (this.task) this.setFields(this.task);
  }

  saveTask(): void {
    if (!this.title.trim()) {
      this.editError = 'Task title is required.';
      return;
    }
    const payload: SaveTaskRequest = {
      title: this.title.trim(),
      description: this.description.trim(),
      assigned_to: this.assignedTo,
      status: this.status,
      priority: this.priority,
      due_date: this.dueDate || null
    };
    this.isSaving = true;
    this.editError = '';
    this.taskService.updateTask(this.teamId, this.projectId, this.taskId, payload).subscribe({
      next: () => {
        this.isSaving = false;
        this.isEditing = false;
        this.successMessage = 'Task updated successfully.';
        this.loadTask();
      },
      error: (error) => {
        this.editError = error.error?.message || 'Unable to update task.';
        this.isSaving = false;
        this.cdr.markForCheck();
      }
    });
  }

  deleteTask(): void {
    if (!this.task || this.isDeleting) return;
    if (!window.confirm(`Delete “${this.task.title}”? This cannot be undone.`)) return;
    this.isDeleting = true;
    this.taskService.deleteTask(this.teamId, this.projectId, this.taskId).subscribe({
      next: () => this.router.navigate(['/tasks'], { state: { taskFeedback: 'Task deleted successfully.' } }),
      error: (error) => {
        this.errorMessage = error.error?.message || 'Unable to delete task.';
        this.isDeleting = false;
        this.cdr.markForCheck();
      }
    });
  }
}
