import { FormControl } from '@angular/forms';

import { trimmedRequired } from './trimmed-required';

describe('trimmedRequired', () => {
  it('accepts text with non-whitespace characters', () => {
    expect(trimmedRequired(new FormControl('  Pizza  '))).toBeNull();
  });

  it('rejects empty, whitespace-only and null values', () => {
    expect(trimmedRequired(new FormControl(''))).toEqual({ required: true });
    expect(trimmedRequired(new FormControl('   '))).toEqual({ required: true });
    expect(trimmedRequired(new FormControl(null))).toEqual({ required: true });
  });
});
