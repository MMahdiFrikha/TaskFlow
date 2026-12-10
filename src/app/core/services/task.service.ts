import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { Project } from '../../features/projects/models/project.model';
import { Task } from '../../features/projects/models/task.model';
import { ProjectService } from './project.service';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private http = inject(HttpClient);
  private projectService = inject(ProjectService);
  private readonly apiUrl = 'http://localhost:3000/projects';

  addTask(projectId: number, task: Task): Observable<Project> {
    const projects = this.projectService.projects();
    const project = projects.find(p => p.id === projectId);

    if (!project) {
      return throwError(() => new Error(`Projet #${projectId} introuvable.`));
    }

    const maxTaskId = projects
      .flatMap(p => p.tasks)
      .reduce((max, t) => Math.max(max, t.id), 0);

    const newTask: Task = {
      ...task,
      id: task.id > 0 ? task.id : maxTaskId + 1
    };

    const updatedTasks: Task[] = [...project.tasks, newTask];
    const nextStatus = this.projectService.computeProjectStatus(updatedTasks);

    return this.http
      .patch<Project>(`${this.apiUrl}/${projectId}`, {
        tasks: updatedTasks,
        status: nextStatus
      })
      .pipe(
        tap(updatedProject => {
          this.projectService.projects.update(list =>
            list.map(p =>
              p.id === projectId
                ? { ...p, ...updatedProject, tasks: updatedTasks, status: nextStatus }
                : p
            )
          );
        }),
        catchError(err => {
          console.error('Erreur ajout tâche:', err);
          return throwError(() => new Error('Erreur lors de l’ajout de la tâche.'));
        })
      );
  }

  updateTask(id: number, task: Task): Observable<Project> {
    const projects = this.projectService.projects();
    const project = projects.find(p => p.tasks.some(t => t.id === id));

    if (!project) {
      return throwError(() => new Error(`Tâche #${id} introuvable.`));
    }

    const updatedTasks: Task[] = project.tasks.map(existing =>
      existing.id === id ? { ...existing, ...task, id } : existing
    );
    const nextStatus = this.projectService.computeProjectStatus(updatedTasks);

    return this.http
      .patch<Project>(`${this.apiUrl}/${project.id}`, {
        tasks: updatedTasks,
        status: nextStatus
      })
      .pipe(
        tap(updatedProject => {
          this.projectService.projects.update(list =>
            list.map(p =>
              p.id === project.id
                ? { ...p, ...updatedProject, tasks: updatedTasks, status: nextStatus }
                : p
            )
          );
        }),
        catchError(err => {
          console.error('Erreur modification tâche:', err);
          return throwError(() => new Error('Erreur lors de la modification de la tâche.'));
        })
      );
  }
}
