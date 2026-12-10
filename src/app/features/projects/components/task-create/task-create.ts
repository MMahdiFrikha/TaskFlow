import { Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Task } from '../../models/task.model';
import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { NavigationHistoryService } from '../../../../core/services/navigation-history.service';
import { TaskForm } from '../../../tasks/components/task-form/task-form';

@Component({
  selector: 'app-task-create',
  standalone: true,
  imports: [TaskForm],
  templateUrl: './task-create.html'
})
export class TaskCreate {
  private router = inject(Router);
  private projectService = inject(ProjectService);
  private taskService = inject(TaskService);
  private notificationService = inject(NotificationService);
  private navigationHistory = inject(NavigationHistoryService);

  id = input.required<string>();

  saving = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  projectName = computed(() => {
    const projectId = Number(this.id());
    return this.projectService.projects().find(p => p.id === projectId)?.name ?? '';
  });

  onSaveTask(task: Task): void {
    const projectId = Number(this.id());
    this.saving.set(true);
    this.errorMessage.set(null);

    this.taskService.addTask(projectId, task).subscribe({
      next: () => {
        this.saving.set(false);
        this.notificationService.show(`Tâche « ${task.title} » ajoutée au projet.`);
        this.navigateBack(projectId);
      },
      error: (err: Error) => {
        this.saving.set(false);
        this.errorMessage.set(err.message || 'Erreur lors de l’ajout de la tâche.');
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
