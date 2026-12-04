import { isSurveyAvailable, surveyEndsIn } from './ends-in-days';

describe('surveyEndsIn', () => {
  it('returns the remaining days rounded up', () => {
    const inTwoAndAHalfDays = new Date(Date.now() + 2.5 * 24 * 60 * 60 * 1000);
    expect(surveyEndsIn(inTwoAndAHalfDays)).toBe(3);
  });

  it('returns a negative number for a date in the past', () => {
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    expect(surveyEndsIn(twoDaysAgo)).toBeLessThan(0);
  });
});

describe('isSurveyAvailable', () => {
  const now = new Date(2026, 11, 4, 15, 0);

  it('is available until the end of the end date', () => {
    expect(isSurveyAvailable(new Date(2026, 11, 4, 0, 0), now)).toBe(true);
  });

  it('is available for a future end date', () => {
    expect(isSurveyAvailable(new Date(2026, 11, 10), now)).toBe(true);
  });

  it('is not available after the end date', () => {
    expect(isSurveyAvailable(new Date(2026, 11, 3), now)).toBe(false);
  });
});
