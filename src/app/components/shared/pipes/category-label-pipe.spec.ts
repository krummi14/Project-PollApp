import { CategoryLabelPipe } from './category-label-pipe';

describe('CategoryLabelPipe', () => {
  const pipe = new CategoryLabelPipe();

  it('returns the label of a known category', () => {
    expect(pipe.transform('teamActivities')).toBe('Team Activities');
    expect(pipe.transform('healthAndWellness')).toBe('Health & Wellness');
    expect(pipe.transform('gaming')).toBe('Gaming & Entertainment');
  });

  it('returns an unknown value unchanged', () => {
    expect(pipe.transform('somethingElse')).toBe('somethingElse');
  });

  it('returns an empty string for empty values', () => {
    expect(pipe.transform('')).toBe('');
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});
