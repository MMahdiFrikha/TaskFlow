import { Injectable, computed, inject, signal } from '@angular/core';
import { Project } from '../../features/projects/models/project.model';
import { ProjectService } from './project.service';

@Injectable({
  providedIn: 'root'
})
export class RecentProjectsService {
  private projectService = inject(ProjectService);
  private readonly maxItems = 5;
  private recentIds = signal<number[]>([]);

  readonly recentProjects = computed<Project[]>(() => {
    const all = this.projectService.projects();
    return this.recentIds()
      .map(id => all.find(p => p.id === id))
      .filter((p): p is Project => p !== undefined);
  });

  add(project: Project): void {
    this.recentIds.update(ids => {
      const withoutDuplicate = ids.filter(id => id !== project.id);
      return [project.id, ...withoutDuplicate].slice(0, this.maxItems);
    });
  }

  remove(projectId: number): void {
    this.recentIds.update(ids => ids.filter(id => id !== projectId));
  }
}
