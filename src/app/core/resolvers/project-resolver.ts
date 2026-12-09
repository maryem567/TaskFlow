
import { inject } from '@angular/core';
import {
  ResolveFn,
  Router,
  RedirectCommand
} from '@angular/router';

import { catchError, map, of } from 'rxjs';

import { Project } from '../../features/projects/models/project.model';
import { ProjectService } from '../services/project';

export const projectResolver: ResolveFn<Project | RedirectCommand> = (route) => {

  const projectService = inject(ProjectService);
  const router = inject(Router);

  const id = route.paramMap.get('id');

  // Redirection si l'identifiant est absent
  if (!id) {
    return new RedirectCommand(router.parseUrl('/not-found'));
  }

  return projectService.getProjectById(id).pipe(

    // Vérifier si le projet existe
    map(project => {
      if (!project) {
        return new RedirectCommand(router.parseUrl('/not-found'));
      }

      return project;
    }),

    // Redirection en cas d'erreur
    catchError(() =>
      of(new RedirectCommand(router.parseUrl('/not-found')))
    )

  );
};
