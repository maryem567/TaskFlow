
import { AsyncValidatorFn } from '@angular/forms';
import { of } from 'rxjs';
import { delay, map } from 'rxjs/operators';

import { users } from '../../users/data/users.data';

export function emailExistsValidator(): AsyncValidatorFn {
  return (control) => {
    const email = String(control.value ?? '').trim().toLowerCase();

    return of(users.some(
      user => user.email.toLowerCase() === email
    )).pipe(
      delay(500),
      map(exists => exists ? { emailExists: true } : null)
    );
  };
}
