
import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  isAdmin = signal(localStorage.getItem('isAdmin') === 'true');

  toggleAdmin(): void {
    this.isAdmin.update(value => {
      const newValue = !value;
      localStorage.setItem('isAdmin', String(newValue));
      return newValue;
    });
  }
}
