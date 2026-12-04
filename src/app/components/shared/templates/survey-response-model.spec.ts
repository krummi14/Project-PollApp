import type { Survey } from '../interfaces/survey';
import { SurveyResponseTemplate } from './survey-response-model';

const survey: Survey = {
  id: 7,
  name: 'Seasons',
  date: '2026-12-31',
  category: 'lifestyleAndPreferences',
  description: '',
  questions: [{ question: 'Favorite season', multipleChoice: false, answers: ['Summer', 'Winter'] }],
};

describe('SurveyResponseTemplate', () => {
  it('builds the control name of an answer', () => {
    expect(SurveyResponseTemplate.getControlName(1, 2)).toBe('question1Answer2');
  });

  it('creates one vote for each selected answer', () => {
    const response = new SurveyResponseTemplate(survey, { question0Answer1: true });
    expect(response.surveyId).toBe(7);
    expect(response.questions[0].answers.map((answer) => answer.selected)).toEqual([[], [true]]);
  });

  it('throws if the survey has no ID', () => {
    expect(() => new SurveyResponseTemplate({ ...survey, id: undefined }, {})).toThrowError('Survey ID is missing.');
  });
});
