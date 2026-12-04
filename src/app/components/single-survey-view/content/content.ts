
import { Component, computed, effect, inject, output, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../shared/services/supabase';
import { CapitalizePipe } from '../../shared/pipes/capitalize-pipe';
import { AddQuestionMarkPipe } from '../../shared/pipes/add-question-mark-pipe';
import { SecondButton } from '../../shared/second-button/second-button';
import { ReactiveFormsModule, FormControl, FormGroup } from '@angular/forms';
import { SurveyResponseTemplate } from '../../shared/templates/survey-response-model';
import { getAnswerLabel as getAnswerLabelIndex } from '../../shared/utils/answer-label';
import { isSurveyAvailable } from '../../shared/utils/ends-in-days';
import { CategoryLabelPipe } from '../../shared/pipes/category-label-pipe';

/** Displays the questions of a survey and allows answering them. */
@Component({
  selector: 'app-content',
  imports: [CapitalizePipe, AddQuestionMarkPipe, SecondButton, ReactiveFormsModule, CategoryLabelPipe, RouterLink, DatePipe],
  templateUrl: './content.html',
  styleUrl: './content.scss',
})
export class Content {

  /** Current route used to read the survey ID. */
  private readonly route = inject(ActivatedRoute);
  /** Service for accessing the Supabase database. */
  readonly dbService = inject(SupabaseService);
  /** Router used for navigation after submitting. */
  readonly router = inject(Router);
  /** ID of the displayed survey from the `id` route parameter. */
  readonly surveyId = Number(this.route.snapshot.paramMap.get('id'));
  /** The displayed survey, or `undefined` if it was not found. */
  readonly survey = computed(() => this.dbService.surveys().find(item => item.id == this.surveyId));
  /** Form with one boolean control per answer option. */
  readonly surveyResponseForm = new FormGroup<Record<string, FormControl<boolean>>>({});
  /** Returns the letter (A, B, C, …) for an answer index. */
  readonly getAnswerLabel = getAnswerLabelIndex;
  /** Checks whether a survey is still available. */
  readonly isSurveyAvailable = isSurveyAvailable;
  /** Whether the survey has already been submitted (in this session or earlier on this device). */
  readonly isSurveyCompleted = signal(this.hasAlreadyRespondedToSurvey());

  /** Emits the current (unsaved) answer selection for the live results preview. */
  readonly votePreviewChange = output<Record<string, boolean>>();

  /** Creates a form control for every answer option of the loaded survey. */
  private readonly formEffect = effect(() => {
    const survey = this.survey();
    if (!survey) {
      return;
    }
    for (const [questionIndex, question] of survey.questions.entries()) {
      for (const answerIndex of question.answers.keys()) {
        const controlName = this.getControlName(
          questionIndex,
          answerIndex
        );
        if (!this.surveyResponseForm.contains(controlName)) {
          this.surveyResponseForm.addControl(
            controlName,
            new FormControl(false, { nonNullable: true })
          );
        }
      }
    }
  });

  /**
   * Submits the responses of the survey.
   *
   * @remarks
   * If the survey has already been submitted, navigates to the home page instead.
   * After successful submission, the form is disabled.
   *
   * @throws Error if the survey was not found or has already ended
   */
  async onSubmit() {
    const survey = this.survey();
    if (survey?.id == undefined) {
      throw new Error('Survey was not found.');
    }
    if (this.isSurveyCompleted() || !this.isSurveyAvailable(survey.date)) {
      await this.router.navigateByUrl('/');
      return;
    }
    const surveyResponse = new SurveyResponseTemplate(
      survey,
      this.surveyResponseForm.getRawValue()
    );
    await this.dbService.submitSurveyResponse(
      survey.id,
      surveyResponse
    );
    localStorage.setItem(this.getSurveyResponseStorageKey(survey.id), 'true');
    this.surveyResponseForm.disable();
    this.isSurveyCompleted.set(true);
    this.votePreviewChange.emit({});
  }

  /**
   * Deselects all other answers for single-choice questions.
   *
   * @param questionIndex - Index of the question
   * @param selectedAnswerIndex - Index of the answer just selected
   * @param multipleChoice - Whether multiple answers are allowed
   * @param answerCount - Number of answer options
   * @param isSelected - Whether the answer was selected (rather than deselected)
   */
  deselectOtherAnswers(questionIndex: number, selectedAnswerIndex: number, multipleChoice: boolean, answerCount: number, isSelected: boolean) {
    if (!multipleChoice && isSelected) {
      for (let answerIndex = 0; answerIndex < answerCount; answerIndex += 1) {
        if (answerIndex != selectedAnswerIndex) {
          this.surveyResponseForm.controls[
            this.getControlName(questionIndex, answerIndex)
          ].setValue(false);
        }
      }
    }
    this.votePreviewChange.emit(this.surveyResponseForm.getRawValue());
  }

  /**
   * Builds the name of the form control for an answer.
   *
   * @param questionIndex - Index of the question
   * @param answerIndex - Index of the answer
   * @returns The control name
   */
  getControlName(questionIndex: number, answerIndex: number): string {
    return SurveyResponseTemplate.getControlName(questionIndex, answerIndex);
  }

  /**
   * Checks whether the user has already responded to this survey on this device.
   *
   * @returns `true` if a response for this survey is stored in local storage
   */
  private hasAlreadyRespondedToSurvey(): boolean {
    return localStorage.getItem(this.getSurveyResponseStorageKey(this.surveyId)) === 'true';
  }

  /**
   * Builds the local storage key that marks a survey as answered.
   *
   * @param surveyId - ID of the survey
   * @returns The storage key, e.g. `pollapp.survey.42.responded`
   */
  private getSurveyResponseStorageKey(surveyId: number): string {
    return `pollapp.survey.${surveyId}.responded`;
  }
}
