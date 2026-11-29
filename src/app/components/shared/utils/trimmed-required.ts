import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Requires text input to contain at least one non-whitespace character.
 *
 * @remarks
 * Unlike `Validators.required`, input consisting only of spaces is rejected.
 * Returns the same `{ required: true }` error so existing templates keep working.
 *
 * @param control - The control to validate
 * @returns `null` when valid, otherwise `{ required: true }`
 */
export const trimmedRequired: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  return typeof control.value === 'string' && control.value.trim().length > 0 ? null : { required: true };
};
