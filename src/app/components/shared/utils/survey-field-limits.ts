import { AbstractControl, FormControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { trimmedRequired } from './trimmed-required';

/** Maximum number of characters of a survey name. */
export const MAX_SURVEY_NAME_LENGTH = 50;
/** Maximum number of characters of a survey description. */
export const MAX_DESCRIPTION_LENGTH = 500;
/** Maximum number of characters of a question text. */
export const MAX_QUESTION_LENGTH = 200;
/** Maximum number of characters of an answer option. */
export const MAX_ANSWER_LENGTH = 200;
/** Minimum number of answer options a question needs. */
export const MIN_ANSWERS = 2;

/**
 * Creates a required, initially empty answer control limited to {@link MAX_ANSWER_LENGTH} characters.
 * Whitespace-only input is treated as empty.
 *
 * @returns The new answer control
 */
export function createAnswerControl(): FormControl<string | null> {
  return new FormControl('', [trimmedRequired, Validators.maxLength(MAX_ANSWER_LENGTH)]);
}

/**
 * Requires a `FormArray` of answers to contain at least {@link MIN_ANSWERS} entries.
 *
 * @param control - The answers `FormArray`
 * @returns `null` when valid, otherwise `{ minAnswers: { required, actual } }`
 */
export const minAnswersValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const length = Array.isArray(control.value) ? control.value.length : 0;
  return length >= MIN_ANSWERS ? null : { minAnswers: { required: MIN_ANSWERS, actual: length } };
};
