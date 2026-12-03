import { Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Project, ProjectStatus } from '../../models/project.model';
import { TaskPriority, TaskStatus } from '../../models/task.model';
import { User } from '../../../users/models/user.model';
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
  imports: [CommonModule, TaskList],
  templateUrl: './project-card.html',
  styleUrl: './project-card.css'
})
export class ProjectCard {
  project = input.required<Project>();
  users = input<User[]>([]);
  taskStatusFilter = input<TaskStatusFilter>('all');

  projectSelected = output<Project>();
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
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'En cours':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'En attente':
        return 'bg-amber-50 text-amber-700 border-amber-200';
    }
  }

  selectProject(): void {
    this.projectSelected.emit(this.project());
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
