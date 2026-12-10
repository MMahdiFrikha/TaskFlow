import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Project } from '../../models/project.model';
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
  ProjectTaskStatusChangeEvent,
  TaskStatusFilter
} from '../project-card/project-card';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ProjectCard, EmptyState],
  templateUrl: './project-list.html',
  styleUrl: './project-list.css'
})
export class ProjectList implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projectService = inject(ProjectService);
  private userService = inject(UserService);
  private favoritesService = inject(FavoritesService);
  private recentProjectsService = inject(RecentProjectsService);
  private notificationService = inject(NotificationService);
  private confirmDialog = inject(ConfirmDialogService);

  readonly projectServiceId = this.projectService.instanceId;
  readonly projects = this.projectService.projects;
  readonly loading = this.projectService.loading;
  readonly error = this.projectService.error;
  readonly users = this.userService.users;

  searchTerm = signal<string>('');
  taskStatusFilter = signal<TaskStatusFilter>('all');
  selectedProjectId = signal<number | null>(null);

  selectedProject = computed(() => {
    const id = this.selectedProjectId();
    if (id === null) {
      return null;
    }
    return this.projects().find(p => p.id === id) ?? null;
  });

  filteredProjects = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) {
      return this.projects();
    }
    return this.projects().filter(project =>
      project.name.toLowerCase().includes(term)
    );
  });

  ngOnInit(): void {
    console.log(`[ProjectList] ProjectService id = ${this.projectServiceId}`);
    this.projectService.getProjects().subscribe();
    this.userService.getUsers().subscribe();

    // Synchroniser la recherche avec le query param ?q=... (TP 7 Partie 2.8)
    this.route.queryParamMap.subscribe(params => {
      const q = params.get('q') ?? '';
      if (this.searchTerm() !== q) {
        this.searchTerm.set(q);
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: value.trim() ? value : null },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }

  reload(): void {
    this.projectService.getProjects(true).subscribe();
    this.userService.getUsers(true).subscribe();
  }

  setTaskFilter(filter: TaskStatusFilter): void {
    this.taskStatusFilter.set(filter);
  }

  onProjectSelected(project: Project): void {
    console.log(project);
    this.selectedProjectId.set(project.id);
    this.recentProjectsService.add(project);
  }

  async onProjectDeleted(projectId: number): Promise<void> {
    const target = this.projects().find(p => p.id === projectId);
    if (!target) {
      return;
    }
    const wasFavorite = this.favoritesService.isFavorite(projectId);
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
    if (this.selectedProjectId() === projectId) {
      this.selectedProjectId.set(null);
    }

    this.notificationService.show(`Projet « ${target.name} » supprimé.`, () => {
      this.projectService.restoreProject(snapshot);
      if (wasFavorite) {
        this.favoritesService.toggle(snapshot.id);
      }
      this.notificationService.show(`Projet « ${snapshot.name} » restauré.`);
    });
  }

  onTaskStatusChange(event: ProjectTaskStatusChangeEvent): void {
    this.projectService.updateTaskStatus(event.projectId, event.taskId, event.status);
    this.notificationService.show(`Statut mis à jour : ${event.status}.`);
  }

  async onTaskDelete(event: ProjectTaskDeleteEvent): Promise<void> {
    const project = this.projects().find(p => p.id === event.projectId);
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
