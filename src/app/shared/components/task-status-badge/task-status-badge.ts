import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskStatus } from '../../../features/projects/models/task.model';

@Component({
  selector: 'app-task-status-badge',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './task-status-badge.html'
})
export class TaskStatusBadge {
  status = input.required<TaskStatus>();

  get badgeClasses(): string {
    switch (this.status()) {
      case 'Terminé':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'En cours':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'En attente':
        return 'bg-amber-50 text-amber-700 border-amber-200';
    }
  }
}
