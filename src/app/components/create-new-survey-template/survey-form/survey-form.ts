import { Component, ElementRef, inject, OnDestroy, signal } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Button } from '../../shared/button/button';
import { AddNewQuestion, QuestionForm } from '../../create-new-survey-template/add-new-question/add-new-question';
import { DeleteButton } from '../../shared/delete-button/delete-button';
import { SecondButton } from '../../shared/second-button/second-button';
import { SupabaseService } from '../../shared/services/supabase';
import { Surveytemplate } from '../../shared/templates/surveytemplate';
import { SURVEY_CATEGORIES } from '../../shared/utils/survey-categories';
import { Router } from '@angular/router';
import { Dialog } from '../../shared/services/dialog';
import {
  createAnswerControl,
  MAX_DESCRIPTION_LENGTH,
  MAX_QUESTION_LENGTH,
  MAX_SURVEY_NAME_LENGTH,
  MIN_ANSWERS,
  minAnswersValidator,
} from '../../shared/utils/survey-field-limits';
import { isWhitespaceOnly, trimmedRequired } from '../../shared/utils/trimmed-required';
import { getAnswerLabel } from '../../shared/utils/answer-label';

/**
 * Formats a date as `YYYY-MM-DD` in local time, as expected by `<input type="date">`.
 *
 * @remarks
 * Uses local date parts instead of `toISOString()` to avoid a shift
 * to the previous day caused by the UTC conversion.
 *
 * @param date - The date to format
 * @returns The date as a `YYYY-MM-DD` string
 */
function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Creates a validator that rejects dates before the given minimum date.
 *
 * @remarks
 * Empty values are considered valid, because the end date is optional.
 * `YYYY-MM-DD` strings can be compared lexicographically.
 *
 * @param minimumDate - Earliest allowed date as `YYYY-MM-DD`
 * @returns A validator returning `{ pastDate: true }` for dates in the past
 */
function notInPastValidator(minimumDate: string): ValidatorFn {
  return (control: AbstractControl<string | null>): ValidationErrors | null => {
    const value = control.value;
    return value && value < minimumDate ? { pastDate: true } : null;
  };
}

/**
 * Form for creating and publishing a new survey.
 *
 * @remarks
 * Manages the name, end date, category, description and questions of the survey.
 * After successful publishing, a confirmation is shown briefly
 * and the form is reset.
 */
@Component({
  selector: 'app-survey-form',
  imports: [Button, AddNewQuestion, ReactiveFormsModule, DeleteButton, SecondButton],
  templateUrl: './survey-form.html',
  styleUrl: './survey-form.scss',
})

export class SurveyForm implements OnDestroy {
  /** Available survey categories for selection. */
  readonly categories = SURVEY_CATEGORIES;
  /** Whether the "Survey published" confirmation is visible. */
  readonly publishedConfirmationIsVisible = signal(false);
  /** Whether the survey is currently being published; prevents duplicate submissions. */
  readonly isPublishing = signal(false);
  /** Today's date as `YYYY-MM-DD`; earliest selectable end date. */
  readonly minimumEndDate = toDateInputValue(new Date());
  /** Maximum number of characters of the survey name. */
  readonly maxSurveyNameLength = MAX_SURVEY_NAME_LENGTH;
  /** Maximum number of characters of the description. */
  readonly maxDescriptionLength = MAX_DESCRIPTION_LENGTH;
  /** Whether a control contains only whitespace. */
  readonly isWhitespaceOnly = isWhitespaceOnly;
  /** Whether the user tried to publish an incomplete form; shows the validation summary. */
  readonly submitAttempted = signal(false);
  /** Error message shown when saving the survey failed, or `null`. */
  readonly publishError = signal<string | null>(null);

  /** Reactive form containing all fields of the new survey. */
  surveyForm = new FormGroup({
    name: new FormControl('', [trimmedRequired, Validators.maxLength(MAX_SURVEY_NAME_LENGTH)]),
    date: new FormControl('', notInPastValidator(this.minimumEndDate)),
    category: new FormControl('', Validators.required),
    description: new FormControl('', Validators.maxLength(MAX_DESCRIPTION_LENGTH)),
    question: new FormArray([this.createQuestionForm()]),
  });

  /** Shortcut to the `FormArray` containing all questions. */
  readonly questions = this.surveyForm.controls.question;
  /** Service for accessing the Supabase database. */
  surveyService: SupabaseService = inject(SupabaseService);
  private readonly dialog = inject(Dialog);
  private readonly router = inject(Router);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  /** Timer handle for automatically hiding the publish confirmation. */
  private publishedConfirmationTimeout?: ReturnType<typeof setTimeout>;

  /**
   * Validates the form and publishes the survey to the database.
   *
   * @remarks
   * If a publish request is already running, the call is ignored.
   * If the form is invalid, all fields are marked as touched, a summary of the
   * missing required fields is shown, the first invalid field is focused and nothing is saved.
   * All text values are trimmed before saving.
   * After saving successfully, a confirmation is shown and the form
   * (except the category) is reset.
   * Errors while saving are logged and shown to the user.
   *
   * @returns A promise that resolves once the operation has completed
   */
  async onSubmit() {
    if (this.isPublishing()) {
      return;
    }
    this.publishError.set(null);
    if (this.surveyForm.invalid) {
      this.submitAttempted.set(true);
      this.surveyForm.markAllAsTouched();
      this.focusFirstInvalidField();
      return;
    }
    this.submitAttempted.set(false);
    this.isPublishing.set(true);
    try {
      const value = this.surveyForm.getRawValue();
      const surveyData = new Surveytemplate({
        name: (value.name ?? '').trim(),
        date: this.getEndDate(value.date),
        category: value.category ?? '',
        description: (value.description ?? '').trim(),
        questions: value.question.map((question) => ({
          question: (question.question ?? '').trim(),
          multipleChoice: question.multipleChoice ?? false,
          answers: question.answers.map((answer) => (answer ?? '').trim()),
        })),
      });
      const createdSurvey = await this.surveyService.createSurvey(surveyData);
      if (createdSurvey.id == null) {
        throw new Error('Saved survey is missing an ID.');
      }

      this.publishedConfirmationIsVisible.set(true);
      this.publishedConfirmationTimeout = setTimeout(() => {
        this.dialog.closeCreateSurveyDialog();
        void this.router.navigate(['/vote', createdSurvey.id]);
      }, 3_000);
    } catch (error) {
      console.error('Error while publishing survey:', error);
      this.publishError.set('The survey could not be published. Please try again.');
    } finally {
      // Stay locked after success until the dialog closes; unlock on failure so the user can retry.
      if (!this.publishedConfirmationIsVisible()) {
        this.isPublishing.set(false);
      }
    }
  }

  /**
   * Lists the fields that still prevent the survey from being published.
   *
   * @returns Human-readable names of all invalid fields, in form order
   */
  getMissingFields(): string[] {
    const { name, date, category } = this.surveyForm.controls;
    const missing: string[] = [];
    if (name.invalid) missing.push('Survey name');
    if (date.invalid) missing.push('End date');
    if (category.invalid) missing.push('Category');
    this.questions.controls.forEach((questionForm, questionIndex) => {
      const number = questionIndex + 1;
      const { question, answers } = questionForm.controls;
      if (question.invalid) missing.push(`Question ${number}`);
      answers.controls.forEach((answer, answerIndex) => {
        if (answer.invalid) missing.push(`Question ${number}, answer ${getAnswerLabel(answerIndex)}`);
      });
      if (answers.hasError('minAnswers')) missing.push(`Question ${number}: at least ${MIN_ANSWERS} answers`);
    });
    return missing;
  }

  /** Moves the keyboard focus to the first invalid input or select of the form. */
  private focusFirstInvalidField() {
    const firstInvalid = this.elementRef.nativeElement.querySelector<HTMLElement>(
      'input.ng-invalid, select.ng-invalid, textarea.ng-invalid',
    );
    firstInvalid?.focus();
  }

  /** Clears a still running confirmation timer when the component is destroyed. */
  ngOnDestroy() {
    if (this.publishedConfirmationTimeout) {
      clearTimeout(this.publishedConfirmationTimeout);
    }
  }

  /**
   * Returns the selected end date or one calendar year from today when none is set.
   *
   * @param date - The selected date as `YYYY-MM-DD`, or empty
   * @returns The end date as `YYYY-MM-DD`
   */
  private getEndDate(date: string | null): string {
    if (date) {
      return date;
    }
    const endDate = new Date();
    endDate.setFullYear(endDate.getFullYear() + 1);
    return toDateInputValue(endDate);
  }

  /** Adds a new, empty question to the form. */
  addQuestion() {
    this.questions.push(this.createQuestionForm());
  }

  /**
   * Removes the question at the given index, keeping at least one question.
   *
   * @param index - Index of the question to remove
   */
  removeQuestion(index: number) {
    if (this.questions.length > 1) {
      this.questions.removeAt(index);
    }
  }

  /**
   * Creates a new form group for a question with two empty answers.
   *
   * @returns The newly created {@link QuestionForm}
   */
  private createQuestionForm(): QuestionForm {
    return new FormGroup({
      question: new FormControl('', [trimmedRequired, Validators.maxLength(MAX_QUESTION_LENGTH)]),
      multipleChoice: new FormControl(false),
      answers: new FormArray([createAnswerControl(), createAnswerControl()], minAnswersValidator),
    });
  }

  /**
   * Resets a single field of the form.
   *
   * @param field - Name of the field: `'name'`, `'date'` or `'description'`
   */
  delete(field: string) {
    switch (field) {
      case 'name':
        this.surveyForm.controls.name.reset('');
        break;
      case 'date':
        this.surveyForm.controls.date.reset('');
        break;
      case 'description':
        this.surveyForm.controls.description.reset('');
        break;
      default:
        break;
    }
  }
}
