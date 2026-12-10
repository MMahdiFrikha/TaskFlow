import { Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project } from '../../../projects/models/project.model';
import { ProjectService } from '../../../../core/services/project.service';
import { UserService } from '../../../../core/services/user.service';
import { FavoritesService } from '../../../../core/services/favorites.service';
import { RecentProjectsService } from '../../../../core/services/recent-projects.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import {
  ProjectCard,
  ProjectTaskDeleteEvent,
  ProjectTaskStatusChangeEvent
} from '../../../projects/components/project-card/project-card';

@Component({
  selector: 'app-favorites-page',
  standalone: true,
  imports: [RouterLink, ProjectCard, EmptyState],
  templateUrl: './favorites-page.html'
})
export class FavoritesPage implements OnInit {
  private projectService = inject(ProjectService);
  private userService = inject(UserService);
  readonly favoritesService = inject(FavoritesService);
  private recentProjectsService = inject(RecentProjectsService);
  private notificationService = inject(NotificationService);
  private confirmDialog = inject(ConfirmDialogService);

  readonly users = this.userService.users;

  favoriteProjects = computed<Project[]>(() =>
    this.projectService
      .projects()
      .filter(project => this.favoritesService.isFavorite(project.id))
  );

  ngOnInit(): void {
    this.projectService.getProjects().subscribe();
    this.userService.getUsers().subscribe();
  }

  onProjectSelected(project: Project): void {
    this.recentProjectsService.add(project);
  }

  async onProjectDeleted(projectId: number): Promise<void> {
    const target = this.projectService.projects().find(p => p.id === projectId);
    if (!target) {
      return;
    }
    const snapshot: Project = { ...target, tasks: [...target.tasks] };

    const confirmed = await this.confirmDialog.confirm({
      title: 'Supprimer le projet',
      message: `Voulez-vous vraiment supprimer le projet « ${target.name} » et toutes ses tâches ?`,
      confirmLabel: 'Supprimer'
    });
    if (!confirmed) {
      return;
    }

    this.projectService.deleteProject(projectId);
    this.favoritesService.remove(projectId);
    this.recentProjectsService.remove(projectId);
    this.notificationService.show(`Projet « ${target.name} » supprimé.`, () => {
      this.projectService.restoreProject(snapshot);
      this.favoritesService.toggle(snapshot.id);
      this.notificationService.show(`Projet « ${snapshot.name} » restauré.`);
    });
  }

  onTaskStatusChange(event: ProjectTaskStatusChangeEvent): void {
    this.projectService.updateTaskStatus(event.projectId, event.taskId, event.status);
    this.notificationService.show(`Statut mis à jour : ${event.status}.`);
  }

  async onTaskDelete(event: ProjectTaskDeleteEvent): Promise<void> {
    const project = this.projectService.projects().find(p => p.id === event.projectId);
    const taskIndex = project ? project.tasks.findIndex(t => t.id === event.taskId) : -1;
    const task = taskIndex >= 0 && project ? project.tasks[taskIndex] : undefined;

    const confirmed = await this.confirmDialog.confirm({
      title: 'Supprimer la tâche',
      message: `Voulez-vous vraiment supprimer la tâche « ${task?.title ?? '#' + event.taskId} » ?`,
      confirmLabel: 'Supprimer'
    });
    if (!confirmed) {
      return;
    }

    this.projectService.deleteTask(event.projectId, event.taskId);
    if (task) {
      this.notificationService.show(`Tâche « ${task.title} » supprimée.`, () => {
        this.projectService.restoreTask(event.projectId, task, taskIndex);
        this.notificationService.show(`Tâche « ${task.title} » restaurée.`);
      });
    }
  }
}
