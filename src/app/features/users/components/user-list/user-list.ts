import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { User } from '../../models/user.model';
import { Project } from '../../../projects/models/project.model';
import {
  ProjectTaskDeleteEvent,
  ProjectTaskStatusChangeEvent
} from '../../../projects/components/project-card/project-card';
import { UserService } from '../../../../core/services/user.service';
import { ProjectService } from '../../../../core/services/project.service';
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

  users = signal<User[]>([]);
  projects = signal<Project[]>([]);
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
    this.userService.getUsers().subscribe(users => {
      this.users.set(users);
    });
    this.projectService.getProjects().subscribe(projects => {
      this.projects.set(projects);
    });
  }

  onTaskStatusChange(event: ProjectTaskStatusChangeEvent): void {
    this.projects.update(projects =>
      projects.map(project =>
        project.id !== event.projectId
          ? project
          : {
              ...project,
              tasks: project.tasks.map(task =>
                task.id !== event.taskId
                  ? task
                  : { ...task, status: event.status }
              )
            }
      )
    );
  }

  onTaskDelete(event: ProjectTaskDeleteEvent): void {
    this.projects.update(projects =>
      projects.map(project =>
        project.id !== event.projectId
          ? project
          : {
              ...project,
              tasks: project.tasks.filter(task => task.id !== event.taskId)
            }
      )
    );
  }
}
