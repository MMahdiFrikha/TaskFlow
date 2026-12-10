import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ResolveFn, Router } from '@angular/router';
import { EMPTY, catchError, tap } from 'rxjs';
import { Project } from '../models/project.model';
import { ProjectService } from '../../../core/services/project.service';

export const projectResolver: ResolveFn<Project> = route => {
  const http = inject(HttpClient);
  const router = inject(Router);
  const projectService = inject(ProjectService);

  const idParam = route.paramMap.get('id');
  const id = idParam ? Number(idParam) : NaN;

  if (!idParam || isNaN(id)) {
    router.navigate(['/not-found'], { skipLocationChange: true });
    return EMPTY;
  }

  return http.get<Project>(`http://localhost:3000/projects/${id}`).pipe(
    tap(project => {
      const synced: Project = {
        ...project,
        status: project.tasks.length > 0 ? projectService.computeProjectStatus(project.tasks) : project.status
      };
      projectService.projects.update(list => {
        const exists = list.some(p => p.id === synced.id);
        return exists
          ? list.map(p => (p.id === synced.id ? synced : p))
          : [...list, synced];
      });
    }),
    catchError(() => {
      router.navigate(['/not-found'], { skipLocationChange: true });
      return EMPTY;
    })
  );
};
