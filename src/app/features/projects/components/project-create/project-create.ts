import { Component, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Project } from '../../models/project.model';
import { ProjectService } from '../../../../core/services/project.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { NavigationHistoryService } from '../../../../core/services/navigation-history.service';
import { HasUnsavedChanges } from '../../../../core/guards/unsaved-changes.guard';
import { ProjectForm } from '../project-form/project-form';

@Component({
  selector: 'app-project-create',
  standalone: true,
  imports: [ProjectForm],
  templateUrl: './project-create.html'
})
export class ProjectCreate implements HasUnsavedChanges {
  private projectService = inject(ProjectService);
  private notificationService = inject(NotificationService);
  private navigationHistory = inject(NavigationHistoryService);
  private router = inject(Router);

  private projectForm = viewChild(ProjectForm);

  saving = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  private saved = false;

  hasUnsavedChanges(): boolean {
    if (this.saved) {
      return false;
    }
    return Boolean(this.projectForm()?.hasUnsavedChanges);
  }

  onSaveProject(project: Project): void {
    this.saving.set(true);
    this.errorMessage.set(null);

    this.projectService.addProject(project).subscribe({
      next: created => {
        this.saving.set(false);
        this.saved = true;
        this.notificationService.show(`Projet « ${created.name} » ajouté avec succès.`);
        this.navigationHistory.navigateBack('/projects');
      },
      error: (err: Error) => {
        this.saving.set(false);
        this.errorMessage.set(err.message || 'Erreur lors de la création du projet.');
      }
    });
  }

  onCancel(): void {
    this.navigationHistory.navigateBack('/projects');
  }
}
