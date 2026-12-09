
import { Component, computed, signal, inject } from '@angular/core';
import {
  RouterLink,
  ActivatedRoute,
  Router
} from '@angular/router';

import { TaskService } from '../../../../core/services/task.service';
import { RecentProjectsService } from '../../../../core/services/recent-projects.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { ProjectService } from '../../../../core/services/project';

import { Task } from '../../models/task.model';
import { ProjectCard } from '../project-card/project-card';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [
    ProjectCard,
    RouterLink
  ],
  templateUrl: './project-list.html',
  styleUrl: './project-list.css'
})
export class ProjectList {

  // Services
  private projectService = inject(ProjectService);
  private recentProjectsService = inject(RecentProjectsService);
  private notificationService = inject(NotificationService);
  private taskService = inject(TaskService);

  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // Données des projets
  projects = this.projectService.projects;
  recentProjects = this.recentProjectsService.recentProjects;

  // Chargement et erreurs
  isLoading = this.projectService.isLoading;
  error = this.projectService.error;

  // Gestion des tâches
  isSavingTask = signal(false);
  taskSaveSuccess = signal(false);

  // Recherche
  searchTerm = signal('');

  // Filtrer les projets
  filteredProjects = computed(() => {
    const searchText = this.searchTerm().toLowerCase();

    return this.projects().filter(project =>
      project.name.toLowerCase().includes(searchText)
    );
  });

  constructor() {

    console.log(
      'ID ProjectService dans ProjectList :',
      this.projectService.id
    );

    // Lire le terme de recherche depuis l'URL
    this.route.queryParamMap.subscribe(params => {
      this.searchTerm.set(params.get('q') ?? '');
    });

    // Charger les projets
    this.projectService.getProjects().subscribe({
      next: (projects) => {
        console.log('Projets reçus depuis le serveur :', projects);

        if (this.error()) {
          this.notificationService.showError(
            'Erreur lors du chargement des projets !'
          );
        }
      },

      error: (err) => {
        console.error('Erreur lors du chargement des projets :', err);

        this.notificationService.showError(
          'Impossible de charger les projets !'
        );
      }
    });
  }

  // Rechercher un projet et mettre à jour l'URL
  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value;

    this.searchTerm.set(value);

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        q: value || null
      },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }

  // Modifier le statut d'une tâche
  onTaskStatusChange(event: {
    projectId: number;
    taskId: number;
    newStatus: Task['status'];
  }): void {

    const project = this.projects().find(
      p => String(p.id) === String(event.projectId)
    );

    if (!project) {
      this.notificationService.showError('Projet introuvable !');
      return;
    }

    const task = project.tasks.find(
      t => String(t.id) === String(event.taskId)
    );

    if (!task) {
      this.notificationService.showError('Tâche introuvable !');
      return;
    }

    const updatedTask: Task = {
      ...task,
      status: event.newStatus
    };

    this.taskService.updateTask(
      event.projectId,
      updatedTask
    ).subscribe({
      next: () => {
        this.notificationService.showSuccess(
          'Statut de la tâche modifié avec succès !'
        );
      },

      error: (err) => {
        console.error('Erreur lors du changement de statut :', err);

        this.notificationService.showError(
          'Erreur lors de la modification du statut !'
        );
      }
    });
  }

  // Supprimer une tâche
  onTaskDelete(event: {
    projectId: number;
    taskId: number;
  }): void {

    this.taskService.deleteTask(
      event.projectId,
      event.taskId
    ).subscribe({
      next: () => {
        this.notificationService.showSuccess(
          'Tâche supprimée avec succès !'
        );
      },

      error: (err) => {
        console.error(
          'Erreur lors de la suppression de la tâche :',
          err
        );

        this.notificationService.showError(
          'Erreur lors de la suppression de la tâche !'
        );
      }
    });
  }

  // Ajouter ou modifier une tâche
  onTaskSaved(event: {
    projectId: number;
    task: Task;
    isEdit: boolean;
  }): void {

    this.taskSaveSuccess.set(false);
    this.isSavingTask.set(true);

    const request = event.isEdit
      ? this.taskService.updateTask(event.projectId, event.task)
      : this.taskService.addTask(event.projectId, event.task);

    request.subscribe({
      next: () => {
        this.isSavingTask.set(false);
        this.taskSaveSuccess.set(true);

        this.notificationService.showSuccess(
          event.isEdit
            ? 'Tâche modifiée avec succès !'
            : 'Tâche ajoutée avec succès !'
        );
      },

      error: (err) => {
        this.isSavingTask.set(false);
        this.taskSaveSuccess.set(false);

        console.error(
          'Erreur lors de l’enregistrement de la tâche :',
          err
        );

        this.notificationService.showError(
          'Erreur lors de l’enregistrement de la tâche !'
        );
      }
    });
  }

  // Supprimer un projet
  onProjectDelete(projectId: number): void {

    this.projectService.deleteProject(projectId).subscribe({
      next: () => {
        this.notificationService.showSuccess(
          'Projet supprimé avec succès !'
        );
      },

      error: (err) => {
        console.error('Erreur lors de la suppression :', err);

        this.notificationService.showError(
          'Erreur lors de la suppression du projet !'
        );
      }
    });
  }
}
