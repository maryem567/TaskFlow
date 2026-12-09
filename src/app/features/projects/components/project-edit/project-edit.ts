
import { Component, input, signal, effect } from '@angular/core';
import { Router } from '@angular/router';

import { ProjectForm } from '../project-form/project-form';
import { Project } from '../../models/project.model';

import { ProjectService } from '../../../../core/services/project';
import { NotificationService } from '../../../../core/services/notification.service';

import { CanComponentDeactivate } from '../../../../core/guards/unsaved-changes-guard';
@Component({
  selector: 'app-project-edit',
  standalone: true,
  imports: [ProjectForm],
  templateUrl: './project-edit.html',
  styleUrl: './project-edit.css'
})
export class ProjectEdit implements CanComponentDeactivate {

  id = input.required<string>();

  project = signal<Project | null>(null);
  isLoading = signal(true);
  error = signal<string | null>(null);

  formHasChanges = signal(false);

  constructor(
    private projectService: ProjectService,
    private notificationService: NotificationService,
    private router: Router
  ) {
    effect((onCleanup) => {
     const projectId = this.id();

if (!projectId) {
  this.error.set('Identifiant du projet invalide.');
  this.isLoading.set(false);
  return;
}

      this.isLoading.set(true);
      this.error.set(null);

      const subscription = this.projectService.getProjectById(projectId).subscribe({
        next: (project) => {
          this.project.set(project);
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error('Erreur lors du chargement :', err);
          this.error.set('Projet introuvable.');
          this.isLoading.set(false);
        }
      });

      onCleanup(() => subscription.unsubscribe());
    });
  }

  hasUnsavedChanges(): boolean {
    return this.formHasChanges();
  }

  onFormChangesChange(hasChanges: boolean): void {
    this.formHasChanges.set(hasChanges);
  }

  onProjectSubmit(updatedProject: Project): void {
    const projectId = this.id();

    this.projectService.updateProject(projectId, updatedProject).subscribe({
      next: () => {
        this.formHasChanges.set(false);

        this.notificationService.showSuccess(
          'Projet modifié avec succès !'
        );

        this.router.navigate(['/projects']);
      },
      error: (err) => {
        console.error('Erreur lors de la modification :', err);

        this.notificationService.showError(
          'Erreur lors de la modification du projet !'
        );
      }
    });
  }

  cancelEdit(): void {
    this.router.navigate(['/projects']);
  }
}
