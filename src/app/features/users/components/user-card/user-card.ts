import { Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { User, UserRole } from '../../models/user.model';
import { Project } from '../../../projects/models/project.model';
import { Task } from '../../../projects/models/task.model';
import {
  ProjectTaskDeleteEvent,
  ProjectTaskStatusChangeEvent
} from '../../../projects/components/project-card/project-card';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import { UserProjectGroup } from '../user-project-group/user-project-group';

export interface ProjectTaskGroup {
  project: Project;
  tasks: Task[];
}

@Component({
  selector: 'app-user-card',
  standalone: true,
  imports: [CommonModule, RouterLink, InitialsPipe, EmptyState, UserProjectGroup],
  templateUrl: './user-card.html'
})
export class UserCard {
  user = input.required<User>();
  projects = input.required<Project[]>();

  taskStatusChange = output<ProjectTaskStatusChangeEvent>();
  taskDelete = output<ProjectTaskDeleteEvent>();

  roleColors: Record<UserRole, string> = {
    'Développeur': '#3b82f6',
    'Designer': '#8b5cf6',
    'Chef de projet': '#f59e0b',
    'Testeur': '#10b981'
  };

  get avatarColor(): string {
    return this.roleColors[this.user().role] ?? '#64748b';
  }

  projectGroups = computed<ProjectTaskGroup[]>(() => {
    const userId = this.user().id;
    return this.projects()
      .map(project => ({
        project,
        tasks: project.tasks.filter(task => task.assigneeId === userId)
      }))
      .filter(group => group.tasks.length > 0);
  });

  allTasks = computed<Task[]>(() =>
    this.projectGroups().flatMap(group => group.tasks)
  );

  todoCount = computed(() =>
    this.allTasks().filter(t => t.status === 'En attente').length
  );

  inProgressCount = computed(() =>
    this.allTasks().filter(t => t.status === 'En cours').length
  );

  doneCount = computed(() =>
    this.allTasks().filter(t => t.status === 'Terminé').length
  );

  onTaskStatusChange(event: ProjectTaskStatusChangeEvent): void {
    this.taskStatusChange.emit(event);
  }

  onTaskDelete(event: ProjectTaskDeleteEvent): void {
    this.taskDelete.emit(event);
  }
}
