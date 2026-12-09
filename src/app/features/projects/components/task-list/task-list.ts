
import {
  Component,
  input,
  output,
  signal,
  computed,
  effect
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { Task } from '../../models/task.model';
import { User } from '../../../users/models/user.model';
import { UserService } from '../../../../core/services/user.service';
import { TaskItem } from '../task-item/task-item';
import { TaskForm } from '../../../tasks/components/task-form/task-form';

@Component({
  selector: 'app-task-list',
  standalone: true,
 imports: [TaskItem, TaskForm, RouterLink],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css'
})
export class TaskList {

  // Données reçues du parent
  tasks = input.required<Task[]>();
  projectId = input.required<number>();
  isSavingTask = input(false);
  taskSaveSuccess = input(false);
  showAssignee = input(true);

  // Utilisateurs
  users = signal<User[]>([]);

  // Gestion du formulaire
  showTaskForm = signal(false);
  selectedTask = signal<Task | null>(null);

  // Filtre des tâches
  statusFilter = signal<'Toutes' | 'En cours' | 'Terminées'>('Toutes');

  // Filtrage automatique
  filteredTasks = computed(() => {
    const filter = this.statusFilter();

    if (filter === 'Toutes') {
      return this.tasks();
    }

    if (filter === 'En cours') {
      return this.tasks().filter(
        task => task.status === 'En cours'
      );
    }

    return this.tasks().filter(
      task => task.status === 'Terminé'
    );
  });

  // Événement de changement de statut
  taskStatusChange = output<{
    taskId: Task['id'];
    newStatus: Task['status'];
  }>();

  // Événement de suppression
  taskDelete = output<number>();

  // Événement d'ajout ou modification
  taskSaved = output<{
    task: Task;
    isEdit: boolean;
  }>();

  constructor(private userService: UserService) {

    // Charger les utilisateurs
    this.userService.getUsers().subscribe(users => {
      this.users.set(users);
    });

    // Fermer le formulaire après réussite
    effect(() => {
      if (this.taskSaveSuccess() && !this.isSavingTask()) {
        this.showTaskForm.set(false);
        this.selectedTask.set(null);
      }
    });
  }

  // Ouvrir le formulaire d'ajout
  onAddTask(): void {
    this.selectedTask.set(null);
    this.showTaskForm.set(true);
  }

  // Ouvrir le formulaire de modification
  onEditTask(task: Task): void {
    this.selectedTask.set(task);
    this.showTaskForm.set(true);
  }

  // Recevoir les données du formulaire
  onTaskSubmit(task: Task): void {

    const isEdit = this.selectedTask() !== null;

    this.taskSaved.emit({
      task,
      isEdit
    });

    // Le formulaire reste ouvert pendant l'enregistrement.
  }

  // Fermer manuellement le formulaire
  onCancelForm(): void {
    this.showTaskForm.set(false);
    this.selectedTask.set(null);
  }

  // Modifier le statut
  onTaskStatusChange(
    taskId: Task['id'],
    newStatus: Task['status']
  ): void {
    this.taskStatusChange.emit({
      taskId,
      newStatus
    });
  }

  // Supprimer une tâche
  onDeleteTask(taskId: number): void {
    this.taskDelete.emit(taskId);
  }
}
