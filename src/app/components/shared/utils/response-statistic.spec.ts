import type { Survey } from '../interfaces/survey';
import { getAnswerVoteCount, getAnswerVotePercentage, getQuestionVoteCount } from './response-statistic';

function createSurvey(selected: boolean[][] | null): Survey {
  return {
    id: 1,
    name: 'Seasons',
    date: '2026-12-31',
    category: 'lifestyleAndPreferences',
    description: '',
    questions: [{ question: 'Favorite season', multipleChoice: false, answers: ['Summer', 'Winter', 'Spring'] }],
    response: selected
      ? {
        surveyId: 1,
        questions: [{
          questionIndex: 0,
          question: 'Favorite season',
          answers: selected.map((votes, answerIndex) => ({ answerIndex, answer: `Answer ${answerIndex}`, selected: votes })),
        }],
      }
      : undefined,
  };
}

describe('response statistic', () => {
  const survey = createSurvey([[true, true, true], [true], []]);

  it('counts the votes of an answer', () => {
    expect(getAnswerVoteCount(survey, 0, 0)).toBe(3);
    expect(getAnswerVoteCount(survey, 0, 2)).toBe(0);
  });

  it('counts the votes of a question', () => {
    expect(getQuestionVoteCount(survey, 0)).toBe(4);
  });

  it('calculates the rounded percentage of an answer', () => {
    expect(getAnswerVotePercentage(survey, 0, 0)).toBe(75);
    expect(getAnswerVotePercentage(survey, 0, 1)).toBe(25);
  });

  it('returns 0 when there are no responses', () => {
    const emptySurvey = createSurvey(null);
    expect(getAnswerVoteCount(emptySurvey, 0, 0)).toBe(0);
    expect(getQuestionVoteCount(emptySurvey, 0)).toBe(0);
    expect(getAnswerVotePercentage(emptySurvey, 0, 0)).toBe(0);
  });
});
