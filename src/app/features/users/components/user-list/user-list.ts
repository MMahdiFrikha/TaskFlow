import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ProjectTaskDeleteEvent,
  ProjectTaskStatusChangeEvent
} from '../../../projects/components/project-card/project-card';
import { UserService } from '../../../../core/services/user.service';
import { ProjectService } from '../../../../core/services/project.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { UserCard } from '../user-card/user-card';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [FormsModule, UserCard, EmptyState],
  templateUrl: './user-list.html'
})
export class UserList implements OnInit {
  private userService = inject(UserService);
  private projectService = inject(ProjectService);
  private notificationService = inject(NotificationService);
  private confirmDialog = inject(ConfirmDialogService);

  readonly projectServiceId = this.projectService.instanceId;
  readonly users = this.userService.users;
  readonly projects = this.projectService.projects;

  readonly loading = computed(() => this.userService.loading() || this.projectService.loading());
  readonly error = computed(() => this.userService.error() || this.projectService.error());

  searchTerm = signal<string>('');

  filteredUsers = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) {
      return this.users();
    }
    return this.users().filter(
      user =>
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.role.toLowerCase().includes(term)
    );
  });

  ngOnInit(): void {
    console.log(`[UserList] ProjectService id = ${this.projectServiceId}`);
    this.userService.getUsers().subscribe();
    this.projectService.getProjects().subscribe();
  }

  reload(): void {
    this.userService.getUsers(true).subscribe();
    this.projectService.getProjects(true).subscribe();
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
