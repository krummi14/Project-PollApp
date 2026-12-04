import type { SurveyResponse } from '../interfaces/survey-response';
import { mergeSurveyResponses } from './survey-response';

function createResponse(selected: boolean[][]): SurveyResponse {
  return {
    surveyId: 1,
    questions: [{
      questionIndex: 0,
      question: 'Favorite season',
      answers: selected.map((votes, answerIndex) => ({ answerIndex, answer: `Answer ${answerIndex}`, selected: votes })),
    }],
  };
}

describe('mergeSurveyResponses', () => {
  it('returns the new response when nothing is stored yet', () => {
    const newResponse = createResponse([[true], []]);
    expect(mergeSurveyResponses(null, newResponse)).toBe(newResponse);
  });

  it('concatenates the votes per answer', () => {
    const merged = mergeSurveyResponses(createResponse([[true], [true]]), createResponse([[true], []]));
    expect(merged.questions[0].answers.map((answer) => answer.selected)).toEqual([[true, true], [true]]);
  });

  it('merges responses in the legacy format', () => {
    const legacy = { question0Answer0: true, question0Answer1: false };
    const merged = mergeSurveyResponses(legacy, createResponse([[], [true]]));
    expect(merged.questions[0].answers.map((answer) => answer.selected)).toEqual([[true], [true]]);
  });

  it('throws for stored data in an invalid format', () => {
    expect(() => mergeSurveyResponses({ surveyId: 'x' }, createResponse([[true]]))).toThrowError();
  });
});
