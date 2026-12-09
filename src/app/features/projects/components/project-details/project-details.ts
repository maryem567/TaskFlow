
import { Component, input, effect, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

import { Project } from '../../models/project.model';
import { ProjectService } from '../../../../core/services/project';
import { RecentProjectsService } from '../../../../core/services/recent-projects.service';
import { CommentForm } from '../comment-form/comment-form';

@Component({
  selector: 'app-project-details',
  standalone: true,
  imports: [RouterLink, RouterOutlet, CommentForm],
  templateUrl: './project-details.html',
  styleUrl: './project-details.css'
})
export class ProjectDetails {

  // Projet reçu directement depuis le Resolver
  project = input<Project | null>(null);

  private projectService = inject(ProjectService);
  private recentProjectsService = inject(RecentProjectsService);

  constructor() {
    effect(() => {
      const loadedProject = this.project();

      if (!loadedProject) {
        return;
      }

      // Mettre à jour la liste des projets
      this.projectService.projects.update(projects => {
        const exists = projects.some(
          p => String(p.id) === String(loadedProject.id)
        );

        return exists
          ? projects.map(p =>
              String(p.id) === String(loadedProject.id)
                ? loadedProject
                : p
            )
          : [...projects, loadedProject];
      });

      // Ajouter le projet aux projets récemment consultés
      this.recentProjectsService.addRecent(loadedProject);
    });
  }
}
