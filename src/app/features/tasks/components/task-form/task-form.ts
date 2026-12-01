
import {
  Component,
  input,
  output,
  inject,
  OnInit,
  OnChanges,
  SimpleChanges
} from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  noWhitespaceValidator,
  futureOrTodayValidator,
  completedTaskDateValidator
} from '../../validators/task.validators';

import {
  Task,
  TaskPriority,
  TaskStatus
} from '../../../projects/models/task.model';

import { UserService } from '../../../../core/services/user.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.css'
})
export class TaskForm implements OnInit, OnChanges {

  private fb = inject(FormBuilder);
  private userService = inject(UserService);

  task = input<Task | null>(null);
  isSaving = input(false);
  taskSubmit = output<Task>();

  users = this.userService.users;

  priorities: TaskPriority[] = ['Haute', 'Moyenne', 'Basse'];

  statuses: TaskStatus[] = ['En attente', 'En cours', 'Terminé'];

  taskForm: FormGroup = this.fb.group(
    {
      title: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          noWhitespaceValidator()
        ]
      ],

      description: ['', [Validators.maxLength(200)]],

      priority: ['Moyenne', Validators.required],

      status: ['En attente', Validators.required],

      dueDate: [
        '',
        [
          Validators.required,
          futureOrTodayValidator()
        ]
      ],

      assigneeId: [null]
    },
    {
      validators: [completedTaskDateValidator()]
    }
  );

  ngOnInit(): void {
    this.userService.getUsers().subscribe();

    // Verrouiller ou déverrouiller la date selon le statut
    this.taskForm.get('status')?.valueChanges.subscribe(status => {
      this.updateDueDateState(status);
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['task']) {
      const currentTask = this.task();

      if (currentTask) {
        this.taskForm.patchValue({
          title: currentTask.title,
          description: currentTask.description ?? '',
          priority: currentTask.priority,
          status: currentTask.status,
          dueDate: currentTask.dueDate ?? '',
          assigneeId: currentTask.assigneeId ?? null
        });

        this.updateDueDateState(currentTask.status);

      } else {
        this.taskForm.get('dueDate')?.enable();
        this.resetForm();
      }
    }
  }

  // Gérer la date selon le statut
  private updateDueDateState(status: TaskStatus): void {
    const dueDateControl = this.taskForm.get('dueDate');

    if (status === 'Terminé') {
      dueDateControl?.disable({ emitEvent: false });
    } else {
      dueDateControl?.enable({ emitEvent: false });
    }
  }

  // Réinitialiser le formulaire
  resetForm(): void {
    this.taskForm.reset({
      title: '',
      description: '',
      priority: 'Moyenne',
      status: 'En attente',
      dueDate: '',
      assigneeId: null
    });

    this.taskForm.get('dueDate')?.enable();
  }

  // Enregistrer une tâche
  onSubmit(): void {

    // Empêcher une deuxième soumission pendant le chargement
    if (this.isSaving()) {
      return;
    }

    // Vérifier la validité du formulaire
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const formValue = this.taskForm.getRawValue();

    const taskData: Task = {
      id: this.task()?.id ?? Date.now(),
      title: formValue.title.trim(),
      description: formValue.description?.trim() || undefined,
      priority: formValue.priority,
      status: formValue.status,
      dueDate: formValue.dueDate || undefined,
      assigneeId: formValue.assigneeId ?? undefined
    };

    console.log('Données de la tâche :', taskData);

    // Envoyer la tâche au composant parent
    this.taskSubmit.emit(taskData);

    // Ne pas réinitialiser ici :
    // le parent attend la réponse du serveur.
  }
}
