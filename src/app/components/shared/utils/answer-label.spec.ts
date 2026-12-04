import { getAnswerLabel } from './answer-label';

describe('getAnswerLabel', () => {
  it('converts an index into an uppercase letter', () => {
    expect(getAnswerLabel(0)).toBe('A');
    expect(getAnswerLabel(1)).toBe('B');
    expect(getAnswerLabel(25)).toBe('Z');
  });
});
