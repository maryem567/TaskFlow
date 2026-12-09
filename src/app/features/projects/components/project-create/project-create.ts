
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { ProjectForm } from '../project-form/project-form';
import { Project } from '../../models/project.model';
import { ProjectService } from '../../../../core/services/project';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-project-create',
  standalone: true,
  imports: [ProjectForm],
  templateUrl: './project-create.html',
  styleUrl: './project-create.css'
})
export class ProjectCreate {

  private projectService = inject(ProjectService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  onProjectSubmit(project: Project): void {

    this.projectService.addProject(project).subscribe({
      next: () => {
        this.notificationService.showSuccess(
          'Projet ajouté avec succès !'
        );

        this.router.navigate(['/projects']);
      },

      error: (err) => {
        console.error(err);

        this.notificationService.showError(
          'Erreur lors de l’ajout du projet !'
        );
      }
    });
  }
}
