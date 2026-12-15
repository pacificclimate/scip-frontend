import { expect, test } from 'vitest';
import { yearFromExtendedDate } from './APIDataHelpers.js';

test('reads the year from PCEX timestamps at the UTC year boundary', () => {
    expect(yearFromExtendedDate('2000-12-31T23:59:59Z')).toBe(2000);
    expect(yearFromExtendedDate('2001-01-01T00:00:00Z')).toBe(2001);
});

test('returns NaN for missing timestamps or timestamps without Z', () => {
    expect(yearFromExtendedDate(undefined)).toBeNaN();
    expect(yearFromExtendedDate('2001-01-01T00:00:00')).toBeNaN();
});
