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

/**
 * Whether a control contains text that consists only of whitespace.
 *
 * @remarks
 * Such input is rejected by {@link trimmedRequired}, but the "required"
 * placeholder is not visible because the field is not empty.
 *
 * @param control - The control to check
 * @returns `true` if the value is non-empty but blank
 */
export function isWhitespaceOnly(control: AbstractControl): boolean {
  return typeof control.value === 'string' && control.value.length > 0 && control.value.trim().length === 0;
}
