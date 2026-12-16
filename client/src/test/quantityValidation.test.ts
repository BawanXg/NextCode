import { describe, expect, it } from 'vitest';
import { validateQuantity, validateQuantityChange } from '../validation';

describe('US-06 validateQuantity', () => {
  it.each(['0', '1', '1000000'])('AC1 accepts %s', (value) => {
    expect(validateQuantity(value)).toBeUndefined();
  });

  it.each([
    ['an empty value', '', 'Quantity is required.'],
    ['only spaces', '   ', 'Quantity is required.'],
    ['text', 'abc', 'Quantity must be a number.'],
    ['-1, just below the minimum', '-1', 'Quantity cannot be negative.'],
    ['1000001, just above the maximum', '1000001', 'Quantity must be at most 1,000,000.'],
  ])('AC2 rejects %s', (_label, value, message) => {
    expect(validateQuantity(value)).toBe(message);
  });
});

describe('US-06 validateQuantityChange', () => {
  it('AC1 accepts selling 10 items down to 7', () => {
    expect(validateQuantityChange('7', 10, 'sold', 'Sold')).toEqual({});
  });

  it.each([
    ['a missing reason', '7', '', '', { reason: 'Choose why the quantity changed.' }],
    ['the same quantity', '10', 'sold', 'Sold', { quantity: 'That is the current quantity. Enter the new amount.' }],
    ['a sale that raises the stock', '11', 'sold', 'Sold', { quantity: 'Sold stock must lower the quantity.' }],
    ['a delivery that lowers the stock', '9', 'received', 'Received', { quantity: 'Received stock must increase the quantity.' }],
  ])('rejects %s', (_label, value, reason, reasonLabel, errors) => {
    expect(validateQuantityChange(value, 10, reason, reasonLabel)).toEqual(errors);
  });
});
