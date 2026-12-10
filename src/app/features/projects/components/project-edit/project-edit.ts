import { Component, effect, inject, input, signal, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Project } from '../../models/project.model';
import { ProjectService } from '../../../../core/services/project.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { NavigationHistoryService } from '../../../../core/services/navigation-history.service';
import { HasUnsavedChanges } from '../../../../core/guards/unsaved-changes.guard';
import { ProjectForm } from '../project-form/project-form';

@Component({
  selector: 'app-project-edit',
  standalone: true,
  imports: [ProjectForm, RouterLink],
  templateUrl: './project-edit.html'
})
export class ProjectEdit implements HasUnsavedChanges {
  private projectService = inject(ProjectService);
  private notificationService = inject(NotificationService);
  private navigationHistory = inject(NavigationHistoryService);
  private router = inject(Router);

  id = input.required<string>();

  private projectForm = viewChild(ProjectForm);

  project = signal<Project | null>(null);
  loading = signal<boolean>(true);
  saving = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  private saved = false;

  constructor() {
    effect(() => {
      const numericId = Number(this.id());
      this.saved = false;
      this.errorMessage.set(null);

      if (isNaN(numericId)) {
        this.project.set(null);
        this.loading.set(false);
        return;
      }

      const existing = this.projectService.projects().find(p => p.id === numericId);
      if (existing) {
        this.project.set(existing);
        this.loading.set(false);
        return;
      }

      this.loading.set(true);
      this.projectService.getProjectById(numericId).subscribe(found => {
        this.project.set(found ?? null);
        this.loading.set(false);
      });
    });
  }

  hasUnsavedChanges(): boolean {
    if (this.saved) {
      return false;
    }
    return Boolean(this.projectForm()?.hasUnsavedChanges);
  }

  onSaveProject(project: Project): void {
    this.saving.set(true);
    this.errorMessage.set(null);

    this.projectService.updateProject(project.id, project).subscribe({
      next: updated => {
        this.saving.set(false);
        this.saved = true;
        this.notificationService.show(`Projet « ${updated.name} » modifié avec succès.`);
        this.navigationHistory.navigateBack(`/projects/${updated.id}`);
      },
      error: (err: Error) => {
        this.saving.set(false);
        this.errorMessage.set(err.message || 'Erreur lors de la modification du projet.');
      }
    });
  }

  onCancel(): void {
    const current = this.project();
    const fallback = current ? `/projects/${current.id}` : '/projects';
    this.navigationHistory.navigateBack(fallback);
  }
}
