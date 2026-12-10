import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Project } from '../../../projects/models/project.model';
import { ProjectService } from '../../../../core/services/project.service';
import { FavoritesService } from '../../../../core/services/favorites.service';
import { RecentProjectsService } from '../../../../core/services/recent-projects.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';

@Component({
  selector: 'app-admin-projects',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-projects.html'
})
export class AdminProjects implements OnInit {
  private projectService = inject(ProjectService);
  private favoritesService = inject(FavoritesService);
  private recentProjectsService = inject(RecentProjectsService);
  private notificationService = inject(NotificationService);
  private confirmDialog = inject(ConfirmDialogService);

  readonly projects = this.projectService.projects;

  ngOnInit(): void {
    this.projectService.getProjects().subscribe();
  }

  async deleteProject(project: Project): Promise<void> {
    const wasFavorite = this.favoritesService.isFavorite(project.id);
    const snapshot: Project = { ...project, tasks: [...project.tasks] };

    const confirmed = await this.confirmDialog.confirm({
      title: 'Supprimer le projet',
      message: `Voulez-vous vraiment supprimer le projet « ${project.name} » ?`,
      confirmLabel: 'Supprimer'
    });
    if (!confirmed) {
      return;
    }

    this.projectService.deleteProject(project.id);
    this.favoritesService.remove(project.id);
    this.recentProjectsService.remove(project.id);
    this.notificationService.show(`Projet « ${project.name} » supprimé.`, () => {
      this.projectService.restoreProject(snapshot);
      if (wasFavorite) {
        this.favoritesService.toggle(snapshot.id);
      }
      this.notificationService.show(`Projet « ${snapshot.name} » restauré.`);
    });
  }
}
