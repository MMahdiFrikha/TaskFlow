import { Component, computed, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Project, ProjectStatus } from '../../models/project.model';
import { TaskPriority } from '../../models/task.model';
import { User } from '../../../users/models/user.model';
import { FavoritesService } from '../../../../core/services/favorites.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { TaskList, TaskStatusChangeEvent } from '../task-list/task-list';

export type TaskStatusFilter = 'all' | 'En cours' | 'Terminé';

export interface ProjectTaskStatusChangeEvent extends TaskStatusChangeEvent {
  projectId: number;
}

export interface ProjectTaskDeleteEvent {
  projectId: number;
  taskId: number;
}

@Component({
  selector: 'app-project-card',
  standalone: true,
  imports: [CommonModule, RouterLink, TaskList],
  templateUrl: './project-card.html',
  styleUrl: './project-card.css'
})
export class ProjectCard {
  readonly favoritesService = inject(FavoritesService);
  private notificationService = inject(NotificationService);

  project = input.required<Project>();
  users = input<User[]>([]);
  taskStatusFilter = input<TaskStatusFilter>('all');

  projectSelected = output<Project>();
  projectDeleted = output<number>();
  taskStatusChange = output<ProjectTaskStatusChangeEvent>();
  taskDelete = output<ProjectTaskDeleteEvent>();

  completedTasksCount = computed(() =>
    this.project().tasks.filter(t => t.status === 'Terminé').length
  );

  completionRate = computed(() => {
    const total = this.project().tasks.length;
    if (total === 0) {
      return 0;
    }
    return this.completedTasksCount() / total;
  });

  averageCostPerTask = computed<number | null>(() => {
    const tasks = this.project().tasks;
    if (tasks.length === 0) {
      return null;
    }
    return this.project().budget / tasks.length;
  });

  taskCountByPriority = computed<Record<TaskPriority, number>>(() => {
    const counts: Record<TaskPriority, number> = {
      Basse: 0,
      Haute: 0,
      Moyenne: 0
    };
    for (const task of this.project().tasks) {
      counts[task.priority]++;
    }
    return counts;
  });

  filteredTasks = computed(() => {
    const filter = this.taskStatusFilter();
    const tasks = this.project().tasks;
    if (filter === 'all') {
      return tasks;
    }
    return tasks.filter(task => task.status === filter);
  });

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
    const current = this.project();
    this.favoritesService.toggle(current.id);
    const added = this.favoritesService.isFavorite(current.id);
    this.notificationService.show(
      added ? `« ${current.name} » ajouté aux favoris.` : `« ${current.name} » retiré des favoris.`,
      () => this.favoritesService.toggle(current.id)
    );
  }

  selectProject(): void {
    this.projectSelected.emit(this.project());
  }

  deleteProject(): void {
    this.projectDeleted.emit(this.project().id);
  }

  onTaskStatusChange(event: TaskStatusChangeEvent): void {
    this.taskStatusChange.emit({
      projectId: this.project().id,
      taskId: event.taskId,
      status: event.status
    });
  }

  onTaskDelete(taskId: number): void {
    this.taskDelete.emit({
      projectId: this.project().id,
      taskId
    });
  }
}
