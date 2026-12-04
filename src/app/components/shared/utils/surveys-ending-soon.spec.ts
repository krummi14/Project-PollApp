import type { Survey } from '../interfaces/survey';
import { loadSurveysEndingSoon } from './surveys-ending-soon';

function createSurvey(id: number, daysFromToday: number): Survey {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return { id, name: `Survey ${id}`, date: date.toISOString(), category: 'gaming', description: '', questions: [] };
}

describe('loadSurveysEndingSoon', () => {
  const surveys = [createSurvey(1, 10), createSurvey(2, -3), createSurvey(3, 2), createSurvey(4, 5), createSurvey(5, 1)];

  it('returns only available surveys, sorted by end date and limited to 3', () => {
    expect(loadSurveysEndingSoon(surveys).map((survey) => survey.id)).toEqual([5, 3, 4]);
  });

  it('respects a custom limit', () => {
    expect(loadSurveysEndingSoon(surveys, 1).map((survey) => survey.id)).toEqual([5]);
  });

  it('does not change the original array', () => {
    const copy = [...surveys];
    loadSurveysEndingSoon(surveys);
    expect(surveys).toEqual(copy);
  });
});
