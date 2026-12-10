import { describe, expect, it } from 'vitest';
import { isValidISODate } from '../src/dates.js';

describe('US-01b: product expiry-date validation', () => {
  it.each([
    ['ARA-01', '2026-12-15', true],
    ['ARA-02', '2028-02-29', true],
    ['ARA-03', '2027-02-29', false],
    ['ARA-04', '2026-04-31', false],
    ['ARA-05', '2026-00-15', false],
    ['ARA-06', '2026-13-15', false],
    ['ARA-07', '', false],
    ['ARA-08', '15/12/2026', false],
  ])('%s validates date "%s"', (_id, input, expected) => {
    const actual = isValidISODate(input);

    expect(actual).toBe(expected);
  });
});