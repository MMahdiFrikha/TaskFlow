import { Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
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

    return target.getTime() < today.getTime() ? '#dc2626' : '#d97706';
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
        return 'bg-red-50 text-red-700 border-red-200';
      case 'Moyenne':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'Basse':
        return 'bg-gray-50 text-gray-600 border-gray-200';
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
