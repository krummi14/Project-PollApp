import { SURVEY_CATEGORIES } from './survey-categories';

describe('SURVEY_CATEGORIES', () => {
  it('has unique values', () => {
    const values = SURVEY_CATEGORIES.map((category) => category.value);
    expect(new Set(values).size).toBe(values.length);
  });

  it('contains the "All Surveys" filter option', () => {
    expect(SURVEY_CATEGORIES.some((category) => category.value === 'allSurveys')).toBe(true);
  });
});
