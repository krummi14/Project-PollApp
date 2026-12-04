import { Surveytemplate } from './surveytemplate';

describe('Surveytemplate', () => {
  it('fills missing fields with default values', () => {
    const survey = new Surveytemplate();
    expect(survey.id).toBeUndefined();
    expect(survey.name).toBe('');
    expect(survey.category).toBe('');
    expect(survey.description).toBe('');
    expect(survey.questions).toEqual([]);
    expect(Number.isNaN(new Date(survey.date).getTime())).toBe(false);
  });

  it('keeps the given values', () => {
    const survey = new Surveytemplate({ id: 3, name: 'Seasons', date: '2026-12-31', category: 'gaming' });
    expect(survey.id).toBe(3);
    expect(survey.name).toBe('Seasons');
    expect(survey.date).toBe('2026-12-31');
    expect(survey.category).toBe('gaming');
  });
});
