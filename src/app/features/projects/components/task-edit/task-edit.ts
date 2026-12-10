import { Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Task } from '../../models/task.model';
import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { NavigationHistoryService } from '../../../../core/services/navigation-history.service';
import { TaskForm } from '../../../tasks/components/task-form/task-form';

@Component({
  selector: 'app-task-edit',
  standalone: true,
  imports: [TaskForm],
  templateUrl: './task-edit.html'
})
export class TaskEdit {
  private router = inject(Router);
  private projectService = inject(ProjectService);
  private taskService = inject(TaskService);
  private notificationService = inject(NotificationService);
  private navigationHistory = inject(NavigationHistoryService);

  id = input.required<string>();
  taskId = input.required<string>();

  saving = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  project = computed(() => {
    const projectId = Number(this.id());
    return this.projectService.projects().find(p => p.id === projectId) ?? null;
  });

  task = computed<Task | null>(() => {
    const targetId = Number(this.taskId());
    return this.project()?.tasks.find(t => t.id === targetId) ?? null;
  });

  onSaveTask(updatedTask: Task): void {
    const projectId = Number(this.id());
    const targetId = Number(this.taskId());

    this.saving.set(true);
    this.errorMessage.set(null);

    this.taskService.updateTask(targetId, updatedTask).subscribe({
      next: () => {
        this.saving.set(false);
        this.notificationService.show(`Tâche « ${updatedTask.title} » modifiée avec succès.`);
        this.navigateBack(projectId);
      },
      error: (err: Error) => {
        this.saving.set(false);
        this.errorMessage.set(err.message || 'Erreur lors de la modification de la tâche.');
      }
    });
  }

  onCancel(): void {
    this.navigateBack(Number(this.id()));
  }

  private navigateBack(projectId: number): void {
    this.navigationHistory.navigateBack(`/projects/${projectId}`);
  }
}
