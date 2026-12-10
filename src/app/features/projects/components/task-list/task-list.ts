import { Component, input, output } from '@angular/core';
import { Task, TaskStatus } from '../../models/task.model';
import { User } from '../../../users/models/user.model';
import { TaskItem } from '../task-item/task-item';

export interface TaskStatusChangeEvent {
  taskId: number;
  status: TaskStatus;
}

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [TaskItem],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css'
})
export class TaskList {
  tasks = input.required<Task[]>();
  projectId = input<number | null>(null);
  showAssignee = input<boolean>(true);
  users = input<User[]>([]);

  taskStatusChange = output<TaskStatusChangeEvent>();
  taskDelete = output<number>();

  getAssigneeName(assigneeId?: number): string | null {
    if (!assigneeId) {
      return null;
    }
    const user = this.users().find(u => u.id === assigneeId);
    return user ? user.name : null;
  }

  onTaskStatusChange(taskId: number, status: TaskStatus): void {
    this.taskStatusChange.emit({ taskId, status });
  }

  onTaskDelete(taskId: number): void {
    this.taskDelete.emit(taskId);
  }
}
