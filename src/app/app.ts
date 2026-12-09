
import { Component, inject, signal } from '@angular/core';
import { AuthService } from './core/services/auth';
import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive,
  Router,
  NavigationStart,
  NavigationEnd,
  NavigationCancel,
  NavigationError
} from '@angular/router';

import { FavoritesService } from './core/services/favorites.service';
import { ThemeService } from './core/services/theme.service';
import { NotificationService } from './core/services/notification.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  
  favoritesService = inject(FavoritesService);
  themeService = inject(ThemeService);
  notificationService = inject(NotificationService);
  authService = inject(AuthService);
  private router = inject(Router);

  isNavigating = signal(false);

  constructor() {
    this.router.events.subscribe(event => {

      if (event instanceof NavigationStart) {
        this.isNavigating.set(true);
      }

      if (event instanceof NavigationEnd) {
        this.isNavigating.set(false);

        console.log('Navigation réussie :', event.urlAfterRedirects);
      }

      if (
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        this.isNavigating.set(false);
      }

    });
  }
}
