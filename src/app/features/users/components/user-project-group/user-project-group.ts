import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Task } from '../../../projects/models/task.model';
import { TaskList, TaskStatusChangeEvent } from '../../../projects/components/task-list/task-list';

@Component({
  selector: 'app-user-project-group',
  standalone: true,
  imports: [RouterLink, TaskList],
  templateUrl: './user-project-group.html'
})
export class UserProjectGroup {
  projectId = input.required<number>();
  projectName = input.required<string>();
  tasks = input.required<Task[]>();

  taskStatusChange = output<{ projectId: number; taskId: number; status: TaskStatusChangeEvent['status'] }>();
  taskDelete = output<{ projectId: number; taskId: number }>();

  onTaskStatusChange(event: TaskStatusChangeEvent): void {
    this.taskStatusChange.emit({
      projectId: this.projectId(),
      taskId: event.taskId,
      status: event.status
    });
  }

  onTaskDelete(taskId: number): void {
    this.taskDelete.emit({
      projectId: this.projectId(),
      taskId
    });
  }
}
