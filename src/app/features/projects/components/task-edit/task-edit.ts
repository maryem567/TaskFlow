
import { Component, input, signal, effect, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { Task, TaskPriority, TaskStatus } from '../../models/task.model';
import { ProjectService } from '../../../../core/services/project';
import { TaskService } from '../../../../core/services/task.service';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-task-edit',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './task-edit.html',
  styleUrl: './task-edit.css'
})
export class TaskEdit {

  // Identifiants récupérés depuis les routes
  id = input.required<string>();
  taskId = input.required<string>();

  private projectService = inject(ProjectService);
  private taskService = inject(TaskService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  task = signal<Task | null>(null);
  isLoading = signal(true);
  error = signal<string | null>(null);

  priorities: TaskPriority[] = ['Haute', 'Moyenne', 'Basse'];

  statuses: TaskStatus[] = [
    'En attente',
    'En cours',
    'Terminé'
  ];

  constructor() {

    effect((onCleanup) => {

      const projectId = Number(this.id());
      const taskId = Number(this.taskId());

      if (
        !Number.isInteger(projectId) || projectId <= 0 ||
        !Number.isInteger(taskId) || taskId <= 0
      ) {
        this.error.set('Identifiants invalides.');
        this.isLoading.set(false);
        return;
      }

      this.isLoading.set(true);
      this.error.set(null);
      this.task.set(null);

      const subscription = this.projectService
        .getProjectById(projectId)
        .subscribe({

          next: (project) => {

            // Mettre le projet dans le signal partagé
            this.projectService.projects.update(projects => {
              const exists = projects.some(
                p => String(p.id) === String(project.id)
              );

              return exists
                ? projects.map(p =>
                    String(p.id) === String(project.id) ? project : p
                  )
                : [...projects, project];
            });

            const selectedTask = project.tasks.find(
              t => String(t.id) === String(taskId)
            );

            if (selectedTask) {
              this.task.set({ ...selectedTask });
            } else {
              this.error.set('Tâche introuvable.');
            }

            this.isLoading.set(false);
          },

          error: (err) => {
            console.error(err);
            this.error.set('Projet introuvable.');
            this.isLoading.set(false);
          }

        });

      onCleanup(() => subscription.unsubscribe());
    });
  }

  onSubmit(): void {

    const projectId = Number(this.id());
    const currentTask = this.task();

    if (!currentTask || !currentTask.title.trim()) {
      this.notificationService.showError(
        'Veuillez saisir le titre de la tâche.'
      );
      return;
    }

    this.taskService.updateTask(projectId, currentTask).subscribe({

      next: () => {
        this.notificationService.showSuccess(
          'Tâche modifiée avec succès !'
        );

        this.router.navigate(['/projects', projectId]);
      },

      error: (err) => {
        console.error(err);
        this.notificationService.showError(
          'Erreur lors de la modification de la tâche !'
        );
      }

    });
  }

  cancel(): void {
    this.router.navigate(['/projects', Number(this.id())]);
  }
}
