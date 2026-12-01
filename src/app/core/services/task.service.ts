
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';

import { Task } from '../../features/projects/models/task.model';
import { ProjectService } from './project';

@Injectable({
  providedIn: 'root'
})
export class TaskService {

  private http = inject(HttpClient);
  private projectService = inject(ProjectService);

  private apiUrl = 'http://localhost:3000/projects';

  // Ajouter une tâche à un projet
  addTask(projectId: number, task: Task): Observable<any> {
    const project = this.projectService.projects().find(
      p => String(p.id) === String(projectId)
    );

    if (!project) {
      return throwError(() => new Error('Projet introuvable'));
    }

    const updatedProject = {
      ...project,
      tasks: [...project.tasks, task]
    };

    return this.http.patch(
      `${this.apiUrl}/${projectId}`,
      { tasks: updatedProject.tasks }
    ).pipe(
      tap(() => {
        this.projectService.projects.update(projects =>
          projects.map(p =>
            String(p.id) === String(projectId)
              ? updatedProject
              : p
          )
        );
      }),
      catchError(err => {
        console.error('Erreur lors de l’ajout de la tâche :', err);
        return throwError(() => err);
      })
    );
  }

  // Modifier une tâche
  updateTask(projectId: number, task: Task): Observable<any> {
    const project = this.projectService.projects().find(
      p => String(p.id) === String(projectId)
    );

    if (!project) {
      return throwError(() => new Error('Projet introuvable'));
    }

    const updatedTasks = project.tasks.map(t =>
      String(t.id) === String(task.id) ? task : t
    );

    const updatedProject = {
      ...project,
      tasks: updatedTasks
    };

    return this.http.patch(
      `${this.apiUrl}/${projectId}`,
      { tasks: updatedTasks }
    ).pipe(
      tap(() => {
        this.projectService.projects.update(projects =>
          projects.map(p =>
            String(p.id) === String(projectId)
              ? updatedProject
              : p
          )
        );
      }),
      catchError(err => {
        console.error('Erreur lors de la modification de la tâche :', err);
        return throwError(() => err);
      })
    );
  }

  // Supprimer une tâche
  deleteTask(projectId: number, taskId: number): Observable<any> {
    const project = this.projectService.projects().find(
      p => String(p.id) === String(projectId)
    );

    if (!project) {
      return throwError(() => new Error('Projet introuvable'));
    }

    const updatedTasks = project.tasks.filter(
      task => String(task.id) !== String(taskId)
    );

    const updatedProject = {
      ...project,
      tasks: updatedTasks
    };

    return this.http.patch(
      `${this.apiUrl}/${projectId}`,
      { tasks: updatedTasks }
    ).pipe(
      tap(() => {
        this.projectService.projects.update(projects =>
          projects.map(p =>
            String(p.id) === String(projectId)
              ? updatedProject
              : p
          )
        );
      }),
      catchError(err => {
        console.error('Erreur lors de la suppression de la tâche :', err);
        return throwError(() => err);
      })
    );
  }
}
