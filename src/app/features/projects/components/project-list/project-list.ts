import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Project } from '../../models/project.model';
import { User } from '../../../users/models/user.model';
import { ProjectService } from '../../../../core/services/project.service';
import { UserService } from '../../../../core/services/user.service';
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
  imports: [CommonModule, FormsModule, ProjectCard, EmptyState],
  templateUrl: './project-list.html',
  styleUrl: './project-list.css'
})
export class ProjectList implements OnInit {
  private projectService = inject(ProjectService);
  private userService = inject(UserService);

  projects = signal<Project[]>([]);
  users = signal<User[]>([]);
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
    this.projectService.getProjects().subscribe(projects => {
      this.projects.set(projects);
    });
    this.userService.getUsers().subscribe(users => {
      this.users.set(users);
    });
  }

  setTaskFilter(filter: TaskStatusFilter): void {
    this.taskStatusFilter.set(filter);
  }

  onProjectSelected(project: Project): void {
    console.log(project);
    this.selectedProjectId.set(project.id);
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
