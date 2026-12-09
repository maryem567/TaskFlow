
import { Component, input, signal, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { User } from '../../models/user.model';
import { UserService } from '../../../../core/services/user.service';

@Component({
  selector: 'app-user-details',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './user-details.html',
  styleUrl: './user-details.css'
})
export class UserDetails {

  // Identifiant récupéré depuis l'URL
  id = input.required<string>();

  // Utilisateur sélectionné
  user = signal<User | null>(null);

  isLoading = signal(true);
  error = signal<string | null>(null);

  private userService = inject(UserService);

  constructor() {

    effect((onCleanup) => {

      const userId = Number(this.id());

      if (!userId || !Number.isInteger(userId)) {
        this.error.set('Identifiant utilisateur invalide.');
        this.isLoading.set(false);
        return;
      }

      this.isLoading.set(true);
      this.error.set(null);
      this.user.set(null);

      const subscription = this.userService
        .getUserById(userId)
        .subscribe({

          next: (user) => {
            if (user) {
              this.user.set(user);
            } else {
              this.error.set('Utilisateur introuvable.');
            }

            this.isLoading.set(false);
          },

          error: (err) => {
            console.error(err);
            this.error.set('Erreur lors du chargement de l’utilisateur.');
            this.isLoading.set(false);
          }

        });

      onCleanup(() => subscription.unsubscribe());
    });
  }
}
