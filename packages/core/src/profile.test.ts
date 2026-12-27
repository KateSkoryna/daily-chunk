import { describe, expect, it } from 'vitest';

import { defaultSex, sexes } from './profile';

describe('sexes', () => {
  it('offers female, male and diverse, in that order', () => {
    expect(sexes).toEqual(['female', 'male', 'diverse']);
  });

  it('starts with nothing chosen, which is not one of the offered choices', () => {
    expect(defaultSex).toBe('unspecified');
    expect(sexes).not.toContain(defaultSex);
  });
});
