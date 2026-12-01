import {
  AbstractControl,
  ValidationErrors,
  ValidatorFn
} from '@angular/forms';

// 1. Vérifier que le titre ne contient pas uniquement des espaces
export function noWhitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (typeof value !== 'string') {
      return null;
    }

    return value.trim().length === 0
      ? { whitespace: true }
      : null;
  };
}

// 2. Vérifier que la date d'échéance est aujourd'hui ou dans le futur
export function futureOrTodayValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (!value) {
      return null;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = new Date(`${value}T00:00:00`);

    if (isNaN(dueDate.getTime())) {
      return { invalidDate: true };
    }

    return dueDate < today
      ? { pastDate: true }
      : null;
  };
}

// 3. Validation du formulaire :
// Si le statut est "Terminé", la date doit être renseignée
export function completedTaskDateValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const status = group.get('status')?.value;
    const dueDate = group.get('dueDate')?.value;

    if (status === 'Terminé' && !dueDate) {
      return { completedTaskWithoutDate: true };
    }

    return null;
  };
}