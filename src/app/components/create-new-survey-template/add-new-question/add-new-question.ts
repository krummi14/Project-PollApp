import { Component, input, output } from '@angular/core';
import { DeleteButton } from '../../shared/delete-button/delete-button';
import { ReactiveFormsModule, FormGroup, FormArray, FormControl } from '@angular/forms';
import { AddNewAnswerButton } from '../add-new-answer-button/add-new-answer-button';
import { getAnswerLabel as getAnswerLabelIndex } from '../../shared/utils/answer-label';
import {
  createAnswerControl,
  MAX_ANSWER_LENGTH,
  MAX_QUESTION_LENGTH,
  MIN_ANSWERS,
} from '../../shared/utils/survey-field-limits';
import { isWhitespaceOnly } from '../../shared/utils/trimmed-required';

/**
 * Typed form group for a single question of a survey.
 *
 * @remarks
 * - `question` – Question text
 * - `multipleChoice` – Whether multiple answers may be selected
 * - `answers` – List of answer options
 */
export type QuestionForm = FormGroup<{
  question: FormControl<string | null>;
  multipleChoice: FormControl<boolean | null>;
  answers: FormArray<FormControl<string | null>>;
}>;

/**
 * Component for editing a single question including its answer options
 * in the form for creating a new survey.
 */
@Component({
  selector: 'app-add-new-question',
  imports: [DeleteButton, ReactiveFormsModule, AddNewAnswerButton],
  templateUrl: './add-new-question.html',
  styleUrl: './add-new-question.scss',
})
export class AddNewQuestion {
  /** Form group of the question, passed in by the parent component. */
  readonly questionForm = input.required<QuestionForm>();
  /** Sequential number of the question, displayed in the template. */
  readonly questionNumber = input.required<number>();
  /** Whether the question may be removed entirely (false for the last remaining question). */
  readonly canBeRemoved = input(true);
  /** Emitted when an empty question should be removed from the survey. */
  readonly removeQuestion = output<void>();
  /** Returns the letter (A, B, C, …) for an answer index. */
  readonly getAnswerLabel = getAnswerLabelIndex;
  /** Maximum number of characters of the question text. */
  readonly maxQuestionLength = MAX_QUESTION_LENGTH;
  /** Maximum number of characters of an answer option. */
  readonly maxAnswerLength = MAX_ANSWER_LENGTH;
  /** Minimum number of answer options per question. */
  readonly minAnswers = MIN_ANSWERS;
  /** Whether a control contains only whitespace. */
  readonly isWhitespaceOnly = isWhitespaceOnly;

  /**
   * Returns an example answer as placeholder, matching the example question.
   *
   * @param index - Zero-based index of the answer
   * @returns The placeholder text for the answer input
   */
  getAnswerPlaceholder(index: number): string {
    const examples = ['Spring', 'Summer', 'Autumn', 'Winter'];
    return `e.g. ${examples[index] ?? 'Another answer'}`;
  }

  /** Adds a new, empty, required answer option to the question. */
  addAnswer() {
    this.answers.push(createAnswerControl());
  }

  /**
   * Returns the `FormArray` containing the answer options of the question.
   *
   * @returns The answer controls of the current question
   */
  get answers() {
    return this.questionForm().controls.answers;
  }

  /**
   * Whether the delete button of the question would remove the whole question
   * instead of only clearing its text.
   *
   * @returns `true` if the question text is empty and the question may be removed
   */
  questionWillBeRemoved(): boolean {
    return this.canBeRemoved() && !this.questionForm().controls.question.value?.trim();
  }

  /**
   * Clears or removes fields of the question.
   *
   * @remarks
   * - `'question'` – Resets the question text if it contains text,
   *   otherwise asks the parent to remove the whole question.
   * - `'answers'` with `index` – Clears the answer if it contains text,
   *   otherwise removes the answer.
   * - `'answers'` without `index` – Removes all answers and adds a new empty answer.
   *
   * @param field - Name of the field to clear (`'question'` or `'answers'`)
   * @param index - Optional index of the affected answer
   */
  delete(field: string, index?: number) {
    switch (field) {
      case 'question':
        if (this.questionWillBeRemoved()) {
          this.removeQuestion.emit();
        } else {
          this.questionForm().controls.question.reset('');
        }
        break;
      case 'answers':
        if (index !== undefined) {
          const answerControl = this.answers.at(index);

          if (answerControl.value?.trim()) {
            answerControl.reset('');
          } else {
            this.answers.removeAt(index);
          }
        } else {
          this.answers.clear();
          this.answers.push(createAnswerControl());
        }

        break;
    }
  }
}
