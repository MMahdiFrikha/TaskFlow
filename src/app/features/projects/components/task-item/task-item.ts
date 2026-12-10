import { Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Task, TaskPriority, TaskStatus } from '../../models/task.model';
import { TruncatePipe } from '../../../../shared/pipes/truncate.pipe';
import { DeadlinePipe } from '../../../../shared/pipes/deadline.pipe';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import { HighlightDirective } from '../../../../shared/directives/highlight.directive';
import { OverdueDirective } from '../../../../shared/directives/overdue.directive';
import { TooltipDirective } from '../../../../shared/directives/tooltip.directive';
import { TaskStatusBadge } from '../../../../shared/components/task-status-badge/task-status-badge';

@Component({
  selector: 'app-task-item',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    TruncatePipe,
    DeadlinePipe,
    InitialsPipe,
    HighlightDirective,
    OverdueDirective,
    TooltipDirective,
    TaskStatusBadge
  ],
  templateUrl: './task-item.html',
  styleUrl: './task-item.css'
})
export class TaskItem {
  task = input.required<Task>();
  projectId = input<number | null>(null);
  showAssignee = input<boolean>(true);
  assigneeName = input<string | null>(null);

  taskStatusChange = output<TaskStatus>();
  taskDelete = output<void>();

  private readonly nextStatusMap: Record<TaskStatus, TaskStatus> = {
    'En attente': 'En cours',
    'En cours': 'Terminé',
    'Terminé': 'En attente'
  };

  deadlineColor = computed(() => {
    const currentTask = this.task();
    if (currentTask.status === 'Terminé') {
      return '#16a34a';
    }
    if (!currentTask.dueDate) {
      return '#9ca3af';
    }

    const parts = currentTask.dueDate.split('-').map(Number);
    const target =
      parts.length === 3 && parts.every(n => !isNaN(n))
        ? new Date(parts[0], parts[1] - 1, parts[2])
        : new Date(currentTask.dueDate);

    if (isNaN(target.getTime())) {
      return '#9ca3af';
    }
    target.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return target.getTime() < today.getTime() ? '#ef4444' : '#f59e0b';
  });

  getStatusBorderClass(status: TaskStatus): string {
    switch (status) {
      case 'Terminé':
        return 'border-l-emerald-500';
      case 'En cours':
        return 'border-l-blue-500';
      case 'En attente':
        return 'border-l-amber-500';
    }
  }

  getPriorityClass(priority: TaskPriority): string {
    switch (priority) {
      case 'Haute':
        return 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800';
      case 'Moyenne':
        return 'bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800';
      case 'Basse':
        return 'bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-700';
    }
  }

  cycleStatus(): void {
    const nextStatus = this.nextStatusMap[this.task().status];
    this.taskStatusChange.emit(nextStatus);
  }

  deleteTask(): void {
    this.taskDelete.emit();
  }
}
