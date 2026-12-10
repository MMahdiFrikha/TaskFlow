import { Component, OnInit, computed, effect, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { User, UserRole } from '../../models/user.model';
import { ProjectTaskDeleteEvent, ProjectTaskStatusChangeEvent } from '../../../projects/components/project-card/project-card';
import { UserService } from '../../../../core/services/user.service';
import { ProjectService } from '../../../../core/services/project.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { UserProjectGroup } from '../user-project-group/user-project-group';

@Component({
  selector: 'app-user-details',
  standalone: true,
  imports: [CommonModule, RouterLink, InitialsPipe, EmptyState, UserProjectGroup],
  templateUrl: './user-details.html'
})
export class UserDetails implements OnInit {
  private userService = inject(UserService);
  private projectService = inject(ProjectService);
  private notificationService = inject(NotificationService);
  private confirmDialog = inject(ConfirmDialogService);

  id = input.required<string>();

  user = signal<User | null>(null);
  loading = signal<boolean>(true);

  readonly roleColors: Record<UserRole, string> = {
    'Développeur': '#3b82f6',
    'Designer': '#8b5cf6',
    'Chef de projet': '#f59e0b',
    'Testeur': '#10b981'
  };

  projectGroups = computed(() => {
    const current = this.user();
    if (!current) {
      return [];
    }
    return this.projectService
      .projects()
      .map(project => ({
        project,
        tasks: project.tasks.filter(t => t.assigneeId === current.id)
      }))
      .filter(group => group.tasks.length > 0);
  });

  allTasks = computed(() => this.projectGroups().flatMap(g => g.tasks));
  todoCount = computed(() => this.allTasks().filter(t => t.status === 'En attente').length);
  inProgressCount = computed(() => this.allTasks().filter(t => t.status === 'En cours').length);
  doneCount = computed(() => this.allTasks().filter(t => t.status === 'Terminé').length);

  constructor() {
    effect(() => {
      const numericId = Number(this.id());
      if (isNaN(numericId)) {
        this.user.set(null);
        this.loading.set(false);
        return;
      }

      const cached = this.userService.users().find(u => u.id === numericId);
      if (cached) {
        this.user.set(cached);
        this.loading.set(false);
        return;
      }

      this.loading.set(true);
      this.userService.getUserById(numericId).subscribe(found => {
        this.user.set(found ?? null);
        this.loading.set(false);
      });
    });
  }

  ngOnInit(): void {
    this.projectService.getProjects().subscribe();
    this.userService.getUsers().subscribe();
  }

  getAvatarColor(role: UserRole): string {
    return this.roleColors[role] ?? '#64748b';
  }

  onTaskStatusChange(event: ProjectTaskStatusChangeEvent): void {
    this.projectService.updateTaskStatus(event.projectId, event.taskId, event.status);
    this.notificationService.show(`Statut mis à jour : ${event.status}.`);
  }

  async onTaskDelete(event: ProjectTaskDeleteEvent): Promise<void> {
    const project = this.projectService.projects().find(p => p.id === event.projectId);
    const taskIndex = project ? project.tasks.findIndex(t => t.id === event.taskId) : -1;
    const task = taskIndex >= 0 && project ? project.tasks[taskIndex] : undefined;

    const confirmed = await this.confirmDialog.confirm({
      title: 'Supprimer la tâche',
      message: `Voulez-vous vraiment supprimer la tâche « ${task?.title ?? '#' + event.taskId} » ?`,
      confirmLabel: 'Supprimer'
    });
    if (!confirmed) {
      return;
    }

    this.projectService.deleteTask(event.projectId, event.taskId);
    if (task) {
      this.notificationService.show(`Tâche « ${task.title} » supprimée.`, () => {
        this.projectService.restoreTask(event.projectId, task, taskIndex);
        this.notificationService.show(`Tâche « ${task.title} » restaurée.`);
      });
    }
  }
}
