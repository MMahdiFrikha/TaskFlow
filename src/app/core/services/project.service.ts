import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, finalize, of, tap, throwError } from 'rxjs';
import { Project, ProjectStatus } from '../../features/projects/models/project.model';
import { Task, TaskStatus } from '../../features/projects/models/task.model';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/projects';

  readonly instanceId = Math.random().toString(36).substring(2, 8);

  projects = signal<Project[]>([]);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  private loaded = false;

  constructor() {
    console.log(`[ProjectService] Instance créée — id: ${this.instanceId}`);
  }

  computeProjectStatus(tasks: Task[]): ProjectStatus {
    if (tasks.length === 0) {
      return 'En attente';
    }
    if (tasks.every(t => t.status === 'Terminé')) {
      return 'Terminé';
    }
    if (tasks.some(t => t.status === 'En cours' || t.status === 'Terminé')) {
      return 'En cours';
    }
    return 'En attente';
  }

  getProjects(forceReload = false): Observable<Project[]> {
    if (this.loaded && !forceReload) {
      return of(this.projects());
    }

    this.loading.set(true);
    this.error.set(null);

    return this.http.get<Project[]>(this.apiUrl).pipe(
      tap(projects => {
        const synced = projects.map(p => ({
          ...p,
          status: p.tasks.length > 0 ? this.computeProjectStatus(p.tasks) : p.status
        }));
        this.projects.set(synced);
        this.loaded = true;
      }),
      catchError(err => {
        console.error('Erreur chargement projets:', err);
        this.error.set('Impossible de charger les projets. Vérifiez que json-server tourne sur le port 3000 (npm run api).');
        return of(this.projects());
      }),
      finalize(() => this.loading.set(false))
    );
  }

  getProjectById(id: number): Observable<Project | undefined> {
    return this.http.get<Project>(`${this.apiUrl}/${id}`).pipe(
      tap(project => {
        const synced: Project = {
          ...project,
          status: project.tasks.length > 0 ? this.computeProjectStatus(project.tasks) : project.status
        };
        this.projects.update(list =>
          list.some(p => p.id === synced.id)
            ? list.map(p => (p.id === synced.id ? synced : p))
            : [...list, synced]
        );
      }),
      catchError(() => of(undefined))
    );
  }

  addProject(project: Project): Observable<Project> {
    const nextId = this.projects().reduce((max, p) => Math.max(max, p.id), 0) + 1;
    const payload: Project = {
      ...project,
      id: project.id > 0 ? project.id : nextId,
      tasks: project.tasks ?? []
    };

    return this.http.post<Project>(this.apiUrl, payload).pipe(
      tap(created => {
        this.projects.update(list => [...list, created]);
      }),
      catchError(err => {
        console.error('Erreur ajout projet:', err);
        return throwError(() => new Error('Erreur lors de la création du projet.'));
      })
    );
  }

  restoreProject(project: Project): void {
    this.projects.update(list => {
      if (list.some(p => p.id === project.id)) {
        return list;
      }
      return [...list, project].sort((a, b) => a.id - b.id);
    });

    this.http.post<Project>(this.apiUrl, project).pipe(
      catchError(err => {
        console.error('Erreur restauration projet:', err);
        return of(null);
      })
    ).subscribe();
  }

  updateProject(id: number, project: Project): Observable<Project> {
    const payload: Partial<Project> = {
      name: project.name,
      description: project.description,
      status: project.status,
      startDate: project.startDate,
      budget: project.budget
    };

    return this.http.patch<Project>(`${this.apiUrl}/${id}`, payload).pipe(
      tap(updated => {
        this.projects.update(list =>
          list.map(item => (item.id === id ? { ...item, ...updated } : item))
        );
      }),
      catchError(err => {
        console.error('Erreur modification projet:', err);
        return throwError(() => new Error('Erreur lors de la modification du projet.'));
      })
    );
  }

  deleteProject(projectId: number): void {
    const previous = this.projects();
    this.projects.update(list => list.filter(p => p.id !== projectId));

    this.http.delete(`${this.apiUrl}/${projectId}`).pipe(
      catchError(err => {
        console.error('Erreur suppression projet:', err);
        this.projects.set(previous);
        this.error.set('Erreur lors de la suppression du projet.');
        return of(null);
      })
    ).subscribe();
  }

  updateTaskStatus(projectId: number, taskId: number, status: TaskStatus): void {
    let updatedProject: Project | undefined;

    this.projects.update(projects =>
      projects.map(project => {
        if (project.id !== projectId) {
          return project;
        }
        const nextTasks = project.tasks.map(task =>
          task.id !== taskId ? task : { ...task, status }
        );
        updatedProject = {
          ...project,
          tasks: nextTasks,
          status: this.computeProjectStatus(nextTasks)
        };
        return updatedProject;
      })
    );

    if (updatedProject) {
      this.http
        .patch(`${this.apiUrl}/${projectId}`, {
          tasks: updatedProject.tasks,
          status: updatedProject.status
        })
        .pipe(
          catchError(err => {
            console.error('Erreur mise à jour statut tâche:', err);
            return of(null);
          })
        )
        .subscribe();
    }
  }

  deleteTask(projectId: number, taskId: number): void {
    let updatedProject: Project | undefined;

    this.projects.update(projects =>
      projects.map(project => {
        if (project.id !== projectId) {
          return project;
        }
        const nextTasks = project.tasks.filter(task => task.id !== taskId);
        updatedProject = {
          ...project,
          tasks: nextTasks,
          status: this.computeProjectStatus(nextTasks)
        };
        return updatedProject;
      })
    );

    if (updatedProject) {
      this.http
        .patch(`${this.apiUrl}/${projectId}`, {
          tasks: updatedProject.tasks,
          status: updatedProject.status
        })
        .pipe(
          catchError(err => {
            console.error('Erreur suppression tâche:', err);
            return of(null);
          })
        )
        .subscribe();
    }
  }

  restoreTask(projectId: number, task: Task, index: number): void {
    let updatedProject: Project | undefined;

    this.projects.update(projects =>
      projects.map(project => {
        if (project.id !== projectId || project.tasks.some(t => t.id === task.id)) {
          return project;
        }
        const nextTasks = [...project.tasks];
        const safeIndex = Math.max(0, Math.min(index, nextTasks.length));
        nextTasks.splice(safeIndex, 0, task);
        updatedProject = {
          ...project,
          tasks: nextTasks,
          status: this.computeProjectStatus(nextTasks)
        };
        return updatedProject;
      })
    );

    if (updatedProject) {
      this.http
        .patch(`${this.apiUrl}/${projectId}`, {
          tasks: updatedProject.tasks,
          status: updatedProject.status
        })
        .pipe(
          catchError(err => {
            console.error('Erreur restauration tâche:', err);
            return of(null);
          })
        )
        .subscribe();
    }
  }
}
