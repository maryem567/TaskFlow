
import { Component, input, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { Task, TaskPriority, TaskStatus } from '../../models/task.model';
import { TaskService } from '../../../../core/services/task.service';
import { ProjectService } from '../../../../core/services/project';
import { NotificationService } from '../../../../core/services/notification.service';

import { UserService } from '../../../../core/services/user.service';
import { User } from '../../../users/models/user.model';

@Component({
  selector: 'app-task-create',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './task-create.html',
  styleUrl: './task-create.css'
})
export class TaskCreate {

  // Identifiant du projet récupéré depuis la route parente
  id = input.required<string>();

  private taskService = inject(TaskService);
  private projectService = inject(ProjectService);
  private notificationService = inject(NotificationService);
  private userService = inject(UserService);
  private router = inject(Router);

  users = signal<User[]>([]);

  priorities: TaskPriority[] = ['Haute', 'Moyenne', 'Basse'];

  statuses: TaskStatus[] = [
    'En attente',
    'En cours',
    'Terminé'
  ];

  task: Task = {
    id: Date.now(),
    title: '',
    priority: 'Moyenne',
    status: 'En attente',
    assigneeId: undefined,
    dueDate: '',
    description: ''
  };

  constructor() {
    this.userService.getUsers().subscribe(users => {
      this.users.set(users);
    });
  }

  onSubmit(): void {

    const projectId = Number(this.id());

    if (!projectId || !this.task.title.trim()) {
      this.notificationService.showError(
        'Veuillez saisir le titre de la tâche.'
      );
      return;
    }

    const newTask: Task = {
      ...this.task,
      id: Date.now()
    };

    this.taskService.addTask(projectId, newTask).subscribe({

      next: () => {
        this.notificationService.showSuccess(
          'Tâche ajoutée avec succès !'
        );

        this.router.navigate(['/projects', projectId]);
      },

      error: (err) => {
        console.error('Erreur lors de l’ajout :', err);

        this.notificationService.showError(
          'Erreur lors de l’ajout de la tâche !'
        );
      }

    });
  }

  cancel(): void {
    this.router.navigate(['/projects', Number(this.id())]);
  }
}
