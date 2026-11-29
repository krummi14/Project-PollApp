import { TruncatePipe } from './truncate-pipe';

describe('TruncatePipe', () => {
  const pipe = new TruncatePipe();

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('returns short texts unchanged', () => {
    expect(pipe.transform('Short title', 30)).toBe('Short title');
  });

  it('shortens long texts and appends an ellipsis', () => {
    expect(pipe.transform('abcdefghij', 5)).toBe('abcde…');
  });

  it('returns an empty string for missing values', () => {
    expect(pipe.transform(null)).toBe('');
  });
});
