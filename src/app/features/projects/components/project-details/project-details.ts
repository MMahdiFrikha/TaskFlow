import { Component, OnInit, computed, effect, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { Project, ProjectStatus } from '../../models/project.model';
import { Task, TaskPriority, TaskStatus } from '../../models/task.model';
import { ProjectService } from '../../../../core/services/project.service';
import { UserService } from '../../../../core/services/user.service';
import { FavoritesService } from '../../../../core/services/favorites.service';
import { RecentProjectsService } from '../../../../core/services/recent-projects.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { TaskList, TaskStatusChangeEvent } from '../task-list/task-list';
import { CommentForm } from '../comment-form/comment-form';

export type DetailTaskFilter = 'all' | TaskStatus;

@Component({
  selector: 'app-project-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterOutlet, TaskList, CommentForm],
  templateUrl: './project-details.html'
})
export class ProjectDetails implements OnInit {
  private router = inject(Router);
  private projectService = inject(ProjectService);
  private userService = inject(UserService);
  readonly favoritesService = inject(FavoritesService);
  private recentProjectsService = inject(RecentProjectsService);
  private notificationService = inject(NotificationService);
  private confirmDialog = inject(ConfirmDialogService);

  // Reçu directement depuis projectResolver via withComponentInputBinding()
  project = input.required<Project>();

  readonly users = this.userService.users;
  taskSearch = signal<string>('');
  taskFilter = signal<DetailTaskFilter>('all');

  currentProject = computed<Project>(() => {
    const resolved = this.project();
    return this.projectService.projects().find(p => p.id === resolved.id) ?? resolved;
  });

  completedTasksCount = computed(() =>
    this.currentProject().tasks.filter(t => t.status === 'Terminé').length
  );

  completionRate = computed(() => {
    const total = this.currentProject().tasks.length;
    return total === 0 ? 0 : this.completedTasksCount() / total;
  });

  averageCostPerTask = computed<number | null>(() => {
    const p = this.currentProject();
    return p.tasks.length === 0 ? null : p.budget / p.tasks.length;
  });

  taskCountByPriority = computed<Record<TaskPriority, number>>(() => {
    const counts: Record<TaskPriority, number> = { Basse: 0, Haute: 0, Moyenne: 0 };
    for (const task of this.currentProject().tasks) {
      counts[task.priority]++;
    }
    return counts;
  });

  filteredTasks = computed<Task[]>(() => {
    const p = this.currentProject();
    const filter = this.taskFilter();
    const term = this.taskSearch().toLowerCase().trim();

    return p.tasks.filter(task => {
      const matchesStatus = filter === 'all' || task.status === filter;
      const matchesTerm =
        !term ||
        task.title.toLowerCase().includes(term) ||
        (task.description ?? '').toLowerCase().includes(term);
      return matchesStatus && matchesTerm;
    });
  });

  constructor() {
    effect(() => {
      const p = this.currentProject();
      if (p) {
        this.recentProjectsService.add(p);
      }
    });
  }

  ngOnInit(): void {
    this.userService.getUsers().subscribe();
  }

  get barColor(): string {
    const percentage = this.completionRate() * 100;
    if (percentage < 34) {
      return '#ef4444';
    }
    if (percentage <= 66) {
      return '#f59e0b';
    }
    return '#22c55e';
  }

  getStatusBadgeClass(status: ProjectStatus): string {
    switch (status) {
      case 'Terminé':
        return 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'En cours':
        return 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'En attente':
        return 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
    }
  }

  toggleFavorite(): void {
    const p = this.currentProject();
    this.favoritesService.toggle(p.id);
    const added = this.favoritesService.isFavorite(p.id);
    this.notificationService.show(
      added ? `« ${p.name} » ajouté aux favoris.` : `« ${p.name} » retiré des favoris.`,
      () => this.favoritesService.toggle(p.id)
    );
  }

  async deleteProject(): Promise<void> {
    const p = this.currentProject();
    const wasFavorite = this.favoritesService.isFavorite(p.id);
    const snapshot: Project = { ...p, tasks: [...p.tasks] };

    const confirmed = await this.confirmDialog.confirm({
      title: 'Supprimer le projet',
      message: `Voulez-vous vraiment supprimer le projet « ${p.name} » et toutes ses tâches ?`,
      confirmLabel: 'Supprimer'
    });
    if (!confirmed) {
      return;
    }

    this.projectService.deleteProject(p.id);
    this.favoritesService.remove(p.id);
    this.recentProjectsService.remove(p.id);
    this.notificationService.show(`Projet « ${p.name} » supprimé.`, () => {
      this.projectService.restoreProject(snapshot);
      if (wasFavorite) {
        this.favoritesService.toggle(snapshot.id);
      }
      this.notificationService.show(`Projet « ${snapshot.name} » restauré.`);
    });
    this.router.navigate(['/projects']);
  }

  onTaskStatusChange(event: TaskStatusChangeEvent): void {
    const p = this.currentProject();
    this.projectService.updateTaskStatus(p.id, event.taskId, event.status);
    this.notificationService.show(`Statut mis à jour : ${event.status}.`);
  }

  async onTaskDelete(taskId: number): Promise<void> {
    const p = this.currentProject();
    const taskIndex = p.tasks.findIndex(t => t.id === taskId);
    const task = taskIndex >= 0 ? p.tasks[taskIndex] : undefined;

    const confirmed = await this.confirmDialog.confirm({
      title: 'Supprimer la tâche',
      message: `Voulez-vous vraiment supprimer la tâche « ${task?.title ?? '#' + taskId} » ?`,
      confirmLabel: 'Supprimer'
    });
    if (!confirmed) {
      return;
    }

    this.projectService.deleteTask(p.id, taskId);
    if (task) {
      this.notificationService.show(`Tâche « ${task.title} » supprimée.`, () => {
        this.projectService.restoreTask(p.id, task, taskIndex);
        this.notificationService.show(`Tâche « ${task.title} » restaurée.`);
      });
    }
  }
}
