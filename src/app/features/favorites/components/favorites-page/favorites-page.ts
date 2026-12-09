
import { Component, computed, inject } from '@angular/core';

import { FavoritesService } from '../../../../core/services/favorites.service';
import { ProjectService } from '../../../../core/services/project';

@Component({
  selector: 'app-favorites-page',
  standalone: true,
  imports: [],
  templateUrl: './favorites-page.html',
  styleUrl: './favorites-page.css'
})
export class FavoritesPage {

  private favoritesService = inject(FavoritesService);
  private projectService = inject(ProjectService);

  projects = this.projectService.projects;

  favoriteProjects = computed(() =>
    this.projects().filter(project =>
      this.favoritesService.isFavorite(project.id)
    )
  );

  constructor() {
    this.projectService.getProjects().subscribe();
  }

  removeFavorite(projectId: number): void {
    this.favoritesService.toggle(projectId);
  }
}
